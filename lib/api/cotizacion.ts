import type { Cotizacion, CotizacionData, CotizacionSummary, DollarCasa } from "../types";
import { getStockCurrency } from "@/lib/constants";
import { COTIZACIONES } from "@/lib/constants/cotizaciones";
import { formatCotizacionValue } from "@/lib/formatters/cotizacion";
import { toBuenosAiresISO } from "@/lib/utils/bandas";
import { withLatest } from "@/lib/utils/history";
import { fetchCommodities, fetchCommodityHistory } from "./commodities";
import { fetchCryptoHistory, fetchCryptos } from "./crypto";
import { fetchAllDollars, fetchDollar } from "./dollars";
import { isDollarCasa } from "./guards";
import { computeVariationWithLive, fetchFullDollarHistory, fetchRiesgoPaisHistory } from "./historical";
import {
  fetchBandas,
  fetchBandasHistory,
  fetchInflacion,
  fetchInflacionHistory,
  fetchReservas,
  fetchReservasHistory,
  fetchRiesgoPais,
} from "./indicators";
import { fetchMarketIndex } from "./indices";
import { fetchStock } from "./stocks";

const COMMODITY_NAMES: Record<string, string> = {
  "GC=F": "ORO",
  "BZ=F": "PETROLEO BRENT",
  "NG=F": "GAS NATURAL",
};

async function fetchDollarData(casa: DollarCasa): Promise<CotizacionData | null> {
  const [rates, history] = await Promise.all([fetchAllDollars(), fetchFullDollarHistory(casa)]);
  const rate = rates.find((r) => r.casa === casa);
  const last = history[history.length - 1];
  if (!rate && !last) return null;

  const { compra, venta } = rate ?? last;
  const fecha = rate?.fechaActualizacion ?? last.fecha;
  const oficial = rates.find((r) => r.casa === "oficial");
  const isParallelDollar = rate?.moneda === "USD" && casa !== "oficial" && casa !== "mayorista";

  return {
    kind: "dollar",
    compra,
    venta,
    fecha,
    variacion: rate ? computeVariationWithLive(rate, history) : null,
    brechaOficial:
      isParallelDollar && oficial && oficial.venta > 0
        ? ((venta - oficial.venta) / oficial.venta) * 100
        : null,
    history: rate ? withLatest(history, { fecha: toBuenosAiresISO(new Date(fecha)), compra, venta }) : history,
  };
}

/**
 * Data for a detail page: current value, daily variation and up to one year of
 * history. Returns `null` when no source answers.
 */
export async function fetchCotizacionData({ kind, id }: Cotizacion): Promise<CotizacionData | null> {
  switch (kind) {
    case "dollar":
      return isDollarCasa(id) ? fetchDollarData(id) : null;

    case "riesgo": {
      const [actual, history] = await Promise.all([fetchRiesgoPais(), fetchRiesgoPaisHistory()]);
      const latest = actual ?? history[history.length - 1];
      if (!latest) return null;
      const { fecha, valor } = latest;
      return {
        kind: "value",
        format: "points",
        valor,
        fecha,
        variacion: actual?.variacion ?? null,
        history: withLatest(history, { fecha, valor }),
      };
    }

    case "inflacion": {
      const [actual, history] = await Promise.all([fetchInflacion(), fetchInflacionHistory()]);
      if (!actual) return null;
      return {
        kind: "value",
        format: "percent",
        valor: actual.valor,
        fecha: actual.fecha,
        variacion: null,
        history: history.map(({ fecha, valor }) => ({ fecha, valor })),
      };
    }

    case "reservas": {
      const [actual, history] = await Promise.all([fetchReservas(), fetchReservasHistory()]);
      if (!actual) return null;
      return {
        kind: "value",
        format: "usdMillions",
        valor: actual.valor,
        fecha: actual.fecha,
        variacion: actual.variacion ?? null,
        history: history.slice(-365),
      };
    }

    case "bandas": {
      const [bandas, history, mayorista] = await Promise.all([
        fetchBandas(),
        fetchBandasHistory(),
        fetchDollar("mayorista"),
      ]);
      return {
        kind: "bandas",
        piso: bandas.piso,
        techo: bandas.techo,
        fecha: bandas.fecha,
        fuente: bandas.fuente,
        mayorista: mayorista && mayorista.venta > 0 ? mayorista.venta : null,
        history,
      };
    }

    case "commodity": {
      const [quotes, history] = await Promise.all([fetchCommodities(), fetchCommodityHistory(id)]);
      const quote = quotes.find((q) => q.name === COMMODITY_NAMES[id]);
      if (!quote) return null;
      return {
        kind: "value",
        format: "usd",
        valor: quote.price,
        fecha: quote.fecha,
        variacion: quote.changePercent,
        history,
      };
    }

    case "crypto": {
      const [cryptos, history] = await Promise.all([fetchCryptos(), fetchCryptoHistory(id)]);
      const quote = id === "BTC-USD" ? cryptos.btc : cryptos.eth;
      if (!quote) return null;
      return { kind: "value", format: "usd", ...quote, history };
    }

    case "stock": {
      const stock = await fetchStock(id);
      if (!stock) return null;
      const { price, variation, updatedAt, history } = stock;
      return { kind: "value", format: getStockCurrency(id), valor: price, fecha: updatedAt, variacion: variation, history };
    }

    case "index": {
      const index = await fetchMarketIndex(id);
      if (!index) return null;
      const { value, variation, updatedAt, history } = index;
      return { kind: "value", format: "index", valor: value, fecha: updatedAt, variacion: variation, history };
    }
  }
}

/** Current value of every cotización; the ones without data are omitted. */
export async function fetchCotizacionSummaries(): Promise<CotizacionSummary[]> {
  const summaries = await Promise.all(
    COTIZACIONES.map(async (cotizacion): Promise<CotizacionSummary | null> => {
      const data = await fetchCotizacionData(cotizacion);
      return (
        data && {
          path: cotizacion.path,
          nombre: cotizacion.nombre,
          valor: formatCotizacionValue(data),
          variacion: data.kind === "bandas" ? null : data.variacion,
          lowerIsBetter: cotizacion.kind === "riesgo",
        }
      );
    })
  );
  return summaries.filter((summary): summary is CotizacionSummary => summary !== null);
}
