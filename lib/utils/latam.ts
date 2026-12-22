import type { LatamCurrencyRate, RegionalQuote } from "@/lib/types";

const MS_PER_DAY = 86_400_000;

/**
 * Antigüedad máxima de una cotización regional. Cubre un fin de semana largo;
 * pasado ese plazo se usa la referencia diaria de ER-API.
 */
const MAX_REGIONAL_AGE_DAYS = 4;

/** Unidades de moneda extranjera por 1 USD, con punta compradora y vendedora. */
interface UsdQuote {
  compra: number;
  venta: number;
  fecha: string;
}

export interface LatamSources {
  /** Dólar CCL en ARS: base única de todos los cruces. */
  ccl: { compra: number; venta: number };
  /** Cotizaciones en MXN de mx.dolarapi.com. */
  mx: RegionalQuote[];
  /** Cotizaciones en COP de co.dolarapi.com. */
  co: RegionalQuote[];
  /** Cotizaciones en CLP de cl.dolarapi.com. */
  cl: RegionalQuote[];
  /** Referencia diaria de ER-API: unidades por 1 USD. */
  er: { rates: Record<string, number>; fecha: string } | null;
}

const NOMBRES: Record<string, string> = {
  MXN: "Peso Mexicano",
  COP: "Peso Colombiano",
  UYU: "Peso Uruguayo",
  PEN: "Sol Peruano",
  CLP: "Peso Chileno",
  PYG: "Guaraní Paraguayo",
};

function isFresh(fecha: string, now: Date): boolean {
  const ms = Date.parse(fecha);
  return Number.isFinite(ms) && now.getTime() - ms <= MAX_REGIONAL_AGE_DAYS * MS_PER_DAY;
}

function findQuote(quotes: RegionalQuote[], moneda: string, now: Date): RegionalQuote | null {
  const quote = quotes.find((q) => q.moneda === moneda);
  if (!quote || quote.compra <= 0 || quote.venta <= 0) return null;
  return isFresh(quote.fechaActualizacion, now) ? quote : null;
}

/** Cotización directa del dólar en la moneda local del país. */
function directUsd(quotes: RegionalQuote[], now: Date): UsdQuote | null {
  const usd = findQuote(quotes, "USD", now);
  return usd && { compra: usd.compra, venta: usd.venta, fecha: usd.fechaActualizacion };
}

/** PEN por USD, a partir de las cotizaciones del dólar y del sol en COP. */
function penPerUsd(co: RegionalQuote[], now: Date): UsdQuote | null {
  const usd = findQuote(co, "USD", now);
  const pen = findQuote(co, "PEN", now);
  if (!usd || !pen) return null;
  return {
    compra: usd.compra / pen.venta,
    venta: usd.venta / pen.compra,
    fecha: pen.fechaActualizacion,
  };
}

/**
 * Calcula los ARS por unidad de cada moneda LATAM.
 *
 * Todas pasan por el dólar CCL, así son comparables entre sí. Las puntas se
 * cruzan (compra del CCL sobre venta del dólar local, y viceversa), por lo que
 * la compra nunca supera a la venta. Si la fuente regional falta o está
 * desactualizada se usa ER-API; si tampoco está, la moneda se omite.
 */
export function computeLatamRates(sources: LatamSources, now: Date): LatamCurrencyRate[] {
  const { ccl, mx, co, cl, er } = sources;
  if (!(ccl.compra > 0) || !(ccl.venta > 0)) return [];

  const regional: Record<string, UsdQuote | null> = {
    MXN: directUsd(mx, now),
    COP: directUsd(co, now),
    UYU: null,
    PEN: penPerUsd(co, now),
    CLP: directUsd(cl, now),
    PYG: null,
  };

  const result: LatamCurrencyRate[] = [];
  for (const [moneda, quote] of Object.entries(regional)) {
    const reference = er?.rates[moneda];
    const usd =
      quote ??
      (er && reference !== undefined && reference > 0
        ? { compra: reference, venta: reference, fecha: er.fecha }
        : null);
    if (!usd) continue;

    result.push({
      moneda,
      nombre: NOMBRES[moneda],
      compra: ccl.compra / usd.venta,
      venta: ccl.venta / usd.compra,
      fechaActualizacion: usd.fecha,
    });
  }
  return result;
}
