import type { WalletQuote } from "../types";
import { API_TIMEOUT_MS, COMPARADOLAR_BASE, REVALIDATE_ENTITIES } from "@/lib/constants";
import { parseEntityLogo } from "@/lib/utils/entity-logo";
import { isRecord, readFiniteNumber } from "./guards";

/** Names that ComparaDolar abbreviates or repeats the dollar type in. */
const NAMES: Record<string, string> = {
  "fiwind-mep": "Fiwind",
  "uala-mep": "Ualá",
};

/** "10:00" / "17:00" → "De 10 a 17 h"; `null` when the source has no hours. */
function parseHours(value: unknown): string | null {
  if (!isRecord(value) || typeof value.open !== "string" || typeof value.close !== "string") return null;
  return `De ${value.open.replace(":00", "")} a ${value.close.replace(":00", "")} h`;
}

function parseEntity(value: unknown): { tipo: string; quote: WalletQuote } | null {
  // `stale` marks entities that stopped reporting: their price is weeks old.
  if (!isRecord(value) || value.stale !== false) return null;
  const { slug, prettyName, usdType, lastSeenAt, conditions } = value;
  const ask = readFiniteNumber(value, "ask");
  const bid = readFiniteNumber(value, "bid");
  if (typeof slug !== "string" || typeof prettyName !== "string" || typeof usdType !== "string") return null;
  if (!ask || ask <= 0) return null;

  const hours = value.is24x7 === true ? "Las 24 h" : parseHours(value.hours);
  const condition = typeof conditions === "string" ? conditions : null;
  return {
    tipo: usdType,
    quote: {
      id: slug,
      nombre: NAMES[slug] ?? prettyName,
      logo: parseEntityLogo(value.logoUrl),
      precioCompra: ask,
      precioVenta: bid && bid > 0 ? bid : null,
      comisionCompra: null,
      comisionVenta: null,
      nota: [hours, condition].filter(Boolean).join(" · ") || null,
      fechaActualizacion: typeof lastSeenAt === "string" ? lastSeenAt : new Date().toISOString(),
    },
  };
}

/**
 * Oficial and MEP dollar quotes by bank and app, from ComparaDolar (same author
 * as ComparaPix). Both lists are empty on failure.
 */
export async function fetchDollarEntities(): Promise<{ oficial: WalletQuote[]; mep: WalletQuote[] }> {
  try {
    const res = await fetch(`${COMPARADOLAR_BASE}/usd`, {
      next: { revalidate: REVALIDATE_ENTITIES },
      signal: AbortSignal.timeout(API_TIMEOUT_MS),
    });
    if (!res.ok) {
      console.error(`[fetchDollarEntities] HTTP ${res.status}`);
      return { oficial: [], mep: [] };
    }

    const data: unknown = await res.json();
    if (!Array.isArray(data)) {
      console.error("[fetchDollarEntities] unexpected response shape");
      return { oficial: [], mep: [] };
    }

    const entities = data.flatMap((item) => parseEntity(item) ?? []);
    const byType = (tipo: string) =>
      entities
        .filter((entity) => entity.tipo === tipo)
        .map((entity) => entity.quote)
        .sort((a, b) => a.precioCompra - b.precioCompra);
    return { oficial: byType("Oficial"), mep: byType("MEP") };
  } catch (error) {
    console.error("[fetchDollarEntities] Network error:", error);
    return { oficial: [], mep: [] };
  }
}
