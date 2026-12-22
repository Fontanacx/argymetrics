import type { StockData } from "../types";
import { INTERNATIONAL_STOCK_TICKERS } from "@/lib/constants";
import { fetchStocks } from "./stocks";

export async function getInternationalStocks(): Promise<StockData[]> {
  return fetchStocks(INTERNATIONAL_STOCK_TICKERS);
}
