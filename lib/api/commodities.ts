// ---------------------------------------------------------------------------
// Commodities API Layer
// Fetches Gold, Brent Oil, and Natural Gas prices from Yahoo Finance.
// ---------------------------------------------------------------------------
import type { CommodityQuote } from "../types";
import { computeYahooVariation, fetchYahooChart, parseYahooHistory } from "./yahoo";

/**
 * Fetches a single commodity quote from Yahoo Finance.
 */
async function fetchYahooQuote(symbol: string, name: string): Promise<CommodityQuote | null> {
  const data = await fetchYahooChart(symbol, "5d", 300);
  if (!data) return null;

  const meta = data.meta;
  const price = meta.regularMarketPrice;
  // Never use chartPreviousClose: it is the close before the requested range,
  // not yesterday's.
  const changePercent = price === undefined ? null : computeYahooVariation(data, price);

  if (price === undefined || changePercent === null) {
    console.error(`[fetchYahooQuote] Invalid meta for ${symbol}`);
    return null;
  }

  // meta.regularMarketTime is a unix epoch timestamp in seconds
  const fecha = new Date((meta.regularMarketTime ?? Math.floor(Date.now() / 1000)) * 1000).toISOString();

  return {
    name,
    price,
    changePercent,
    fecha,
  };
}

/**
 * Fetches Gold (GC=F), Brent Crude (BZ=F), and Natural Gas (NG=F) quotes.
 */
export async function fetchCommodities(): Promise<CommodityQuote[]> {
  const [gold, brent, gas] = await Promise.all([
    fetchYahooQuote("GC=F", "ORO"),
    fetchYahooQuote("BZ=F", "PETROLEO BRENT"),
    fetchYahooQuote("NG=F", "GAS NATURAL"),
  ]);

  const results: CommodityQuote[] = [];
  if (gold) results.push(gold);
  if (brent) results.push(brent);
  if (gas) results.push(gas);

  return results;
}

/**
 * Fetches historical daily closing prices (1 year by default) for a given commodity symbol.
 * Uses the shared `parseYahooHistory` helper for consistent date/value normalisation.
 */
export async function fetchCommodityHistory(
  symbol: string,
  range = "1y"
): Promise<{ fecha: string; valor: number }[]> {
  const data = await fetchYahooChart(symbol, range, 3600);
  if (!data) return [];

  if (data.timestamp.length === 0 || data.close.length === 0) {
    console.error(`[fetchCommodityHistory] Invalid historical data payload for ${symbol}`);
    return [];
  }

  return parseYahooHistory(data.timestamp, data.close);
}
