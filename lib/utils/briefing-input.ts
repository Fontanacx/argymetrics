import type { BriefingInput, DollarCasa, MarketSnapshot } from "@/lib/types";
import { formatLongDate, formatMonthYear } from "@/lib/formatters/date";
import { computeBrechaAsOf, findValueAsOf, shiftISODate } from "./time-travel";

/** Arma los datos del briefing y del semáforo a partir de la foto del mercado. */
export function buildBriefingInput(snapshot: MarketSnapshot, date: string): BriefingInput {
  const { dollars, commodities, cryptos, riesgoPais, inflacion, stocks, histories } = snapshot;

  const dollar = (casa: DollarCasa) => {
    const found = dollars.find((d) => d.rate.casa === casa);
    return { value: found?.rate.venta ?? 0, variation: found?.variacion ?? null };
  };
  const commodity = (name: string) => {
    const found = commodities.find((c) => c.name === name);
    return { value: found?.price ?? 0, variation: found?.changePercent ?? null };
  };
  const crypto = (key: "btc" | "eth") => ({
    value: cryptos[key]?.valor ?? 0,
    variation: cryptos[key]?.variacion ?? null,
  });

  const blue = dollar("blue");
  const oficial = dollar("oficial");

  const weekAgo = findValueAsOf(histories.riesgoPais, shiftISODate(date, -7), (e) => e.valor);
  const weeklyChange =
    riesgoPais && weekAgo && weekAgo.value > 0
      ? ((riesgoPais.valor - weekAgo.value) / weekAgo.value) * 100
      : null;

  const lastMep = histories.mep.slice(-7);

  return {
    date: formatLongDate(date),
    blue,
    oficial,
    mep: dollar("bolsa"),
    ccl: dollar("contadoconliqui"),
    cripto: dollar("cripto"),
    brechaBlueOficial: oficial.value > 0 ? ((blue.value - oficial.value) / oficial.value) * 100 : 0,
    // Por fecha y no por posición: el historial puede no incluir el día de hoy.
    brechaBlueYesterday: computeBrechaAsOf(histories.blue, histories.oficial, shiftISODate(date, -1)),
    riesgoPais: { value: riesgoPais?.valor ?? 0, weeklyChange },
    inflacion: {
      value: inflacion?.valor ?? 0,
      date: inflacion ? formatMonthYear(inflacion.fecha) : "",
    },
    gold: commodity("ORO"),
    brent: commodity("PETROLEO BRENT"),
    stocks: stocks.map(({ symbol, name, variation }) => ({ symbol, name, variation })),
    stocksEnVerde: stocks.filter((s) => s.variation !== null && s.variation > 0).length,
    stocksEnRojo: stocks.filter((s) => s.variation !== null && s.variation < 0).length,
    mep7dAverage:
      lastMep.length === 7 ? lastMep.reduce((sum, e) => sum + e.venta, 0) / lastMep.length : null,
    btc: crypto("btc"),
    eth: crypto("eth"),
    wallets: snapshot.walletDollars.map(({ rate }) => ({
      name: rate.casa,
      compra: rate.compra,
      venta: rate.venta,
    })),
  };
}
