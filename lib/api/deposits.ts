import type { DepositRate, PurchasingSeries } from "../types";
import {
  API_TIMEOUT_MS,
  ARGENTINADATOS_BASE,
  FIRST_COMPARABLE_MONTH,
  REVALIDATE_HISTORICAL,
} from "@/lib/constants";
import { BANK_LOGO_OVERRIDES, BANK_LOGO_SOURCES, BANK_NAMES } from "@/lib/constants/banks";
import { buildDepositIndex } from "@/lib/utils/term-deposit";
import { isRecord, parseRiesgoPaisHistory, readFiniteNumber } from "./guards";

async function fetchTasas(resource: "depositos30Dias" | "plazoFijo"): Promise<unknown> {
  try {
    const res = await fetch(`${ARGENTINADATOS_BASE}/v1/finanzas/tasas/${resource}`, {
      next: { revalidate: REVALIDATE_HISTORICAL },
      signal: AbortSignal.timeout(API_TIMEOUT_MS),
    });
    if (!res.ok) {
      console.error(`[fetchTasas] ${resource}: HTTP ${res.status}`);
      return null;
    }
    const data: unknown = await res.json();
    return data;
  } catch (error) {
    console.error(`[fetchTasas] ${resource}: Network error`, error);
    return null;
  }
}

/**
 * Term deposit renewed every month, as a price index comparable with the other
 * purchasing-power series. Source: BCRA's 30-day deposit rate (series 12),
 * served by ArgentinaDatos. `null` when unavailable.
 */
export async function fetchDepositSeries(): Promise<PurchasingSeries | null> {
  // Same `{ fecha, valor }` shape as the riesgo país history.
  const rates = parseRiesgoPaisHistory(await fetchTasas("depositos30Dias")).filter(
    ({ fecha, valor }) => fecha.slice(0, 7) >= FIRST_COMPARABLE_MONTH && valor > 0
  );
  const last = rates[rates.length - 1];
  if (!last) return null;

  const monthly = buildDepositIndex(rates);
  return {
    key: "plazoFijo",
    label: "plazo fijo",
    monthly,
    latest: monthly[last.fecha.slice(0, 7)],
    latestDate: last.fecha,
  };
}

/**
 * Logo URL over https, or `null` when it is not from an allowed source: the
 * image optimizer rejects anything else.
 */
function parseLogo(value: unknown): string | null {
  if (typeof value !== "string" || !URL.canParse(value)) return null;
  const { hostname, pathname } = new URL(value);
  const allowed = BANK_LOGO_SOURCES.some((s) => s.hostname === hostname && pathname.startsWith(s.path));
  return allowed ? `https://${hostname}${pathname}` : null;
}

/** Current 30-day rates by bank, highest first. */
export async function fetchDepositRates(): Promise<DepositRate[]> {
  const data = await fetchTasas("plazoFijo");
  if (!Array.isArray(data)) return [];

  const rates: DepositRate[] = [];
  for (const item of data) {
    if (!isRecord(item) || typeof item.entidad !== "string") continue;
    // 0 means the bank does not take online deposits from non-customers.
    const tnaClientes = readFiniteNumber(item, "tnaClientes") || null;
    const tnaNoClientes = readFiniteNumber(item, "tnaNoClientes") || null;
    if (tnaClientes === null && tnaNoClientes === null) continue;
    rates.push({
      entidad: BANK_NAMES[item.entidad] ?? item.entidad,
      logo: parseLogo(BANK_LOGO_OVERRIDES[item.entidad] ?? item.logo),
      tnaClientes,
      tnaNoClientes,
    });
  }
  return rates.sort((a, b) => (b.tnaClientes ?? 0) - (a.tnaClientes ?? 0));
}
