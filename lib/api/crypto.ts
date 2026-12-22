import type { CryptoRate, CryptoHistoryEntry } from "../types";
import { REVALIDATE_CRYPTO, REVALIDATE_HISTORICAL } from "@/lib/constants";
import { computeYahooVariation, fetchYahooChart, parseYahooHistory } from "./yahoo";

// ---------------------------------------------------------------------------
// Crypto API Layer
// Fetches BTC and ETH prices from Yahoo Finance via the shared yahoo helper.
// ---------------------------------------------------------------------------

/**
 * Fetches a single crypto quote from Yahoo Finance.
 */
async function fetchYahooCrypto(symbol: string): Promise<CryptoRate | null> {
  const data = await fetchYahooChart(symbol, "5d", REVALIDATE_CRYPTO);
  if (!data) return null;

  const valor = data.meta.regularMarketPrice;
  // Never use chartPreviousClose: it is the close before the requested range,
  // not yesterday's.
  const variacion = valor === undefined ? null : computeYahooVariation(data, valor);

  if (valor === undefined || variacion === null) {
    console.error(`[fetchYahooCrypto] Invalid meta for ${symbol}`);
    return null;
  }

  // Yahoo doesn't give a "clean" ISO date for the quote in meta without parsing the timestamp array.
  // We stamp it with now, since we only use fecha for the "Actualizado" UI label,
  // and this reflects our server's fetch time.
  const fecha = new Date().toISOString();

  return { valor, variacion, fecha };
}

/**
 * Fetches Bitcoin (BTC-USD) and Ethereum (ETH-USD) quotes.
 */
export async function fetchCryptos(): Promise<Record<"btc" | "eth", CryptoRate | null>> {
  const [btc, eth] = await Promise.all([
    fetchYahooCrypto("BTC-USD"),
    fetchYahooCrypto("ETH-USD"),
  ]);

  return { btc, eth };
}

/**
 * Fetches historical daily closing prices (1 year by default) for a given crypto symbol.
 * Uses the shared `parseYahooHistory` helper for consistent date/value normalisation.
 */
export async function fetchCryptoHistory(
  symbol: string,
  range = "1y"
): Promise<CryptoHistoryEntry[]> {
  const data = await fetchYahooChart(symbol, range, REVALIDATE_HISTORICAL);
  if (!data) return [];

  if (data.timestamp.length === 0 || data.close.length === 0) {
    console.error(
      `[fetchCryptoHistory] Invalid historical data payload for ${symbol}`
    );
    return [];
  }

  return parseYahooHistory(data.timestamp, data.close);
}
