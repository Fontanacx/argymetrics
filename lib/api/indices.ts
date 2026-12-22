import type { MarketIndex } from "../types";
import { INDEX_TICKERS, INDEX_NAMES, INDEX_CURRENCIES, REVALIDATE_INDICES } from "@/lib/constants";
import { isStale } from "@/lib/utils/history";
import { computeYahooVariation, fetchYahooChart, parseYahooHistory } from "./yahoo";

/** Fetches a single market index with its 1-year daily history. */
export async function fetchMarketIndex(symbol: string): Promise<MarketIndex | null> {
  const data = await fetchYahooChart(symbol, "1y", REVALIDATE_INDICES);
  if (!data) return null;

  const meta = data.meta;

  if (typeof meta.regularMarketPrice !== "number") {
    console.error(`[fetchMarketIndex] Invalid meta for ${symbol}`);
    return null;
  }

  const value = meta.regularMarketPrice;

  // Yahoo reports 0 when it has no intraday range.
  const high = meta.regularMarketDayHigh || value;
  const low = meta.regularMarketDayLow || value;

  // 1-year daily history (structurally identical to MarketIndexHistoryEntry)
  const history = parseYahooHistory(data.timestamp, data.close);

  const updatedAt =
    typeof meta.regularMarketTime === "number"
      ? new Date(meta.regularMarketTime * 1000).toISOString()
      : new Date().toISOString();

  // A discontinued feed has no meaningful "daily" change.
  const variation = isStale(updatedAt, new Date()) ? null : computeYahooVariation(data, value);

  return {
    symbol,
    name: INDEX_NAMES[symbol] || symbol,
    value,
    variation,
    high,
    low,
    currency: INDEX_CURRENCIES[symbol] || "USD",
    history,
    updatedAt,
  };
}

export async function getMarketIndices(): Promise<MarketIndex[]> {
  const results = await Promise.all(INDEX_TICKERS.map(fetchMarketIndex));
  return results.filter((idx): idx is MarketIndex => idx !== null);
}
