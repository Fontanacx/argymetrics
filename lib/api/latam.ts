import { API_TIMEOUT_MS, DOLARAPI_BASE, REVALIDATE_DOLLARS } from "@/lib/constants";
import type { LatamCurrencyRate } from "@/lib/types";
import { computeLatamRates, type LatamSources } from "@/lib/utils/latam";
import { isFiniteNumber, isRecord, parseRegionalQuote, parseRegionalQuotes } from "./guards";

const MX_API = "https://mx.dolarapi.com/v1/cotizaciones";
const CO_API = "https://co.dolarapi.com/v1/cotizaciones";
const CL_API = "https://cl.dolarapi.com/v1/cotizaciones";
/** Daily USD reference: UYU/PYG source and fallback for the other currencies. */
const ER_API = "https://open.er-api.com/v6/latest/USD";

/** Fetches one upstream in isolation: any failure becomes `null`, never a throw. */
async function fetchSource(url: string): Promise<unknown> {
  try {
    const res = await fetch(url, {
      next: { revalidate: REVALIDATE_DOLLARS },
      signal: AbortSignal.timeout(API_TIMEOUT_MS),
    });
    if (!res.ok) {
      console.error(`[fetchLatamCurrencies] ${url}: HTTP ${res.status}`);
      return null;
    }
    const data: unknown = await res.json();
    return data;
  } catch (error) {
    console.error(`[fetchLatamCurrencies] ${url}: network error`, error);
    return null;
  }
}

function parseErRates(value: unknown): LatamSources["er"] {
  if (!isRecord(value) || !isRecord(value.rates)) return null;

  const rates: Record<string, number> = {};
  for (const [code, rate] of Object.entries(value.rates)) {
    if (isFiniteNumber(rate)) rates[code] = rate;
  }

  const updated = value.time_last_update_unix;
  const fecha = (isFiniteNumber(updated) ? new Date(updated * 1000) : new Date()).toISOString();
  return { rates, fecha };
}

/**
 * Fetches ARS → LATAM currency rates (MXN, COP, UYU, PEN, CLP, PYG).
 *
 * Every upstream fails independently: a missing or stale one only affects its
 * own currencies, which then fall back to ER-API. The CCL rate is the base of
 * every cross, so without it the result is `[]`.
 */
export async function fetchLatamCurrencies(): Promise<LatamCurrencyRate[]> {
  const [cclRaw, mxRaw, coRaw, clRaw, erRaw] = await Promise.all([
    fetchSource(`${DOLARAPI_BASE}/v1/dolares/contadoconliqui`),
    fetchSource(MX_API),
    fetchSource(CO_API),
    fetchSource(CL_API),
    fetchSource(ER_API),
  ]);

  const ccl = parseRegionalQuote(cclRaw);
  if (!ccl) {
    console.error("[fetchLatamCurrencies] CCL rate unavailable. Cannot compute cross-rates.");
    return [];
  }

  return computeLatamRates(
    {
      ccl,
      mx: parseRegionalQuotes(mxRaw),
      co: parseRegionalQuotes(coRaw),
      cl: parseRegionalQuotes(clRaw),
      er: parseErRates(erRaw),
    },
    new Date()
  );
}
