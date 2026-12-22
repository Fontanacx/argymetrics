import type { CommodityQuote, CryptoRate, MarketSnapshot, StockData } from "../types";
import { findValueAsOf, inflacionPublishedBy, sliceUntil } from "@/lib/utils/time-travel";
import { fetchCommodities, fetchCommodityHistory } from "./commodities";
import { fetchCryptoHistory, fetchCryptos } from "./crypto";
import {
  fetchDollarsAsOf,
  fetchDollarsWithHistory,
  fetchFullDollarHistory,
  fetchRiesgoPaisHistory,
} from "./historical";
import { fetchInflacion, fetchInflacionHistory, fetchRiesgoPais } from "./indicators";
import { getArgentineStocks } from "./stocks";
import { fetchWalletDollars } from "./wallets";

/** Yahoo range that reaches `MIN_TIME_TRAVEL_DATE`. */
const PAST_RANGE = "5y";
const MAX_ENTRIES = 365;

type ValuePoint = { fecha: string; valor: number };

/** Current market state, from the live sources. */
async function fetchLiveSnapshot(): Promise<MarketSnapshot> {
  const [
    dollars, riesgoPais, inflacion, commodities, cryptos, stocks, wallets, criptoHistory,
    blue, oficial, mep, riesgoHistory, inflacionHistory, gold, brent, btc, eth,
  ] = await Promise.all([
    fetchDollarsWithHistory(),
    fetchRiesgoPais(),
    fetchInflacion(),
    fetchCommodities(),
    fetchCryptos(),
    getArgentineStocks(),
    fetchWalletDollars(),
    fetchFullDollarHistory("cripto"),
    fetchFullDollarHistory("blue"),
    fetchFullDollarHistory("oficial"),
    fetchFullDollarHistory("bolsa"),
    fetchRiesgoPaisHistory(),
    fetchInflacionHistory(),
    fetchCommodityHistory("GC=F"),
    fetchCommodityHistory("BZ=F"),
    fetchCryptoHistory("BTC-USD"),
    fetchCryptoHistory("ETH-USD"),
  ]);

  // Wallets have no history of their own: they borrow the cripto dollar's.
  const criptoVariacion = dollars.find((d) => d.rate.casa === "cripto")?.variacion ?? null;
  const walletDollars = wallets.map((w) => ({
    ...w,
    history: criptoHistory.slice(-30),
    variacion: criptoVariacion,
  }));

  return {
    dollars, riesgoPais, inflacion, commodities, cryptos, stocks, walletDollars,
    histories: {
      blue, oficial, mep, riesgoPais: riesgoHistory, inflacion: inflacionHistory, gold, brent, btc, eth,
    },
  };
}

function commodityAsOf(name: string, history: ValuePoint[], date: string): CommodityQuote[] {
  const match = findValueAsOf(history, date, (e) => e.valor);
  return match ? [{ name, price: match.value, changePercent: match.variation ?? 0, fecha: date }] : [];
}

function cryptoAsOf(history: ValuePoint[], date: string): CryptoRate | null {
  const match = findValueAsOf(history, date, (e) => e.valor);
  return match ? { valor: match.value, variacion: match.variation ?? 0, fecha: date } : null;
}

function stockAsOf(stock: StockData, date: string): StockData[] {
  const history = sliceUntil(stock.history, date, MAX_ENTRIES);
  const match = findValueAsOf(history, date, (e) => e.valor);
  if (!match) return [];
  return [
    {
      ...stock,
      price: match.value,
      variation: match.variation,
      high: match.value,
      low: match.value,
      volume: 0,
      history,
      updatedAt: history[history.length - 1].fecha,
    },
  ];
}

/** Market state at the close of a past date, rebuilt from the daily series. */
async function fetchPastSnapshot(date: string): Promise<MarketSnapshot> {
  const [
    dollars, stocks, blue, oficial, mep, riesgoHistory, inflacionAll,
    goldAll, brentAll, btcAll, ethAll,
  ] = await Promise.all([
    fetchDollarsAsOf(date),
    getArgentineStocks(PAST_RANGE),
    fetchFullDollarHistory("blue", date),
    fetchFullDollarHistory("oficial", date),
    fetchFullDollarHistory("bolsa", date),
    fetchRiesgoPaisHistory(date),
    fetchInflacionHistory(),
    fetchCommodityHistory("GC=F", PAST_RANGE),
    fetchCommodityHistory("BZ=F", PAST_RANGE),
    fetchCryptoHistory("BTC-USD", PAST_RANGE),
    fetchCryptoHistory("ETH-USD", PAST_RANGE),
  ]);

  const until = (history: ValuePoint[]) => sliceUntil(history, date, MAX_ENTRIES);
  const [gold, brent, btc, eth] = [until(goldAll), until(brentAll), until(btcAll), until(ethAll)];
  const inflacion = inflacionPublishedBy(inflacionAll, date);
  const riesgo = findValueAsOf(riesgoHistory, date, (e) => e.valor);

  return {
    dollars,
    riesgoPais: riesgo && {
      fecha: riesgoHistory[riesgoHistory.length - 1].fecha,
      valor: riesgo.value,
      variacion: riesgo.variation,
    },
    inflacion: inflacion[inflacion.length - 1] ?? null,
    commodities: [
      ...commodityAsOf("ORO", gold, date),
      ...commodityAsOf("PETROLEO BRENT", brent, date),
    ],
    cryptos: { btc: cryptoAsOf(btc, date), eth: cryptoAsOf(eth, date) },
    stocks: stocks.flatMap((stock) => stockAsOf(stock, date)),
    walletDollars: [],
    histories: { blue, oficial, mep, riesgoPais: riesgoHistory, inflacion, gold, brent, btc, eth },
  };
}

/**
 * Data for the Resumen page. `null` means live; a past `YYYY-MM-DD` date returns
 * the closing values of that day.
 */
export async function fetchMarketSnapshot(pastDate: string | null): Promise<MarketSnapshot> {
  return pastDate ? fetchPastSnapshot(pastDate) : fetchLiveSnapshot();
}
