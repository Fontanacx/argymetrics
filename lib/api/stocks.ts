import type { StockData } from "../types";
import {
  INTERNATIONAL_STOCK_NAMES,
  REVALIDATE_STOCKS,
  STOCK_NAMES,
  STOCK_TICKERS,
} from "@/lib/constants";
import { computeYahooVariation, fetchYahooChart, parseYahooHistory } from "./yahoo";

/** Fetches a single stock (BYMA or international) with its daily history over `range`. */
export async function fetchStock(symbol: string, range = "1y"): Promise<StockData | null> {
  const data = await fetchYahooChart(symbol, range, REVALIDATE_STOCKS);
  if (!data) return null;

  const { meta } = data;
  const price = meta.regularMarketPrice;
  if (price === undefined) {
    console.error(`[fetchStock] Invalid meta for ${symbol}`);
    return null;
  }

  return {
    symbol,
    name: STOCK_NAMES[symbol] ?? INTERNATIONAL_STOCK_NAMES[symbol] ?? symbol,
    price,
    // Pure daily variation, strictly ignoring 1-year chartPreviousClose
    variation: computeYahooVariation(data, price),
    high: meta.regularMarketDayHigh ?? price,
    low: meta.regularMarketDayLow ?? price,
    volume: meta.regularMarketVolume ?? 0,
    history: parseYahooHistory(data.timestamp, data.close),
    updatedAt: (meta.regularMarketTime !== undefined
      ? new Date(meta.regularMarketTime * 1000)
      : new Date()
    ).toISOString(),
  };
}

export async function fetchStocks(symbols: string[], range = "1y"): Promise<StockData[]> {
  const results = await Promise.all(symbols.map((symbol) => fetchStock(symbol, range)));
  return results.filter((stock): stock is StockData => stock !== null);
}

export async function getArgentineStocks(range = "1y"): Promise<StockData[]> {
  return fetchStocks(STOCK_TICKERS, range);
}
