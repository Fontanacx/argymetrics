import type { InflacionMensual, PurchasingSeries } from "@/lib/types";

/** Valor especial de "hasta": el último dato de cada serie. */
export const TODAY = "hoy";

const toMonth = (fecha: string): string => fecha.slice(0, 7);

/**
 * Nivel de precios por mes (`YYYY-MM`), acumulando el IPC mensual. La base es
 * el mes anterior al primero de la serie; solo importan los cocientes.
 */
export function buildPriceIndex(inflacion: InflacionMensual[]): Record<string, number> {
  const index: Record<string, number> = {};
  let level = 1;
  for (const { fecha, valor } of inflacion) {
    level *= 1 + valor / 100;
    index[toMonth(fecha)] = Number(level.toPrecision(8));
  }
  return index;
}

/** Promedio mensual del precio de venta. */
export function monthlyAverages(history: { fecha: string; venta: number }[]): Record<string, number> {
  const totals = new Map<string, { sum: number; count: number }>();
  for (const { fecha, venta } of history) {
    if (!(venta > 0)) continue;
    const month = totals.get(toMonth(fecha)) ?? { sum: 0, count: 0 };
    totals.set(toMonth(fecha), { sum: month.sum + venta, count: month.count + 1 });
  }
  return Object.fromEntries(
    [...totals].map(([month, { sum, count }]) => [month, Number((sum / count).toFixed(2))])
  );
}

/**
 * Pesos de `to` que equivalen a `amount` pesos de `from` según una serie.
 * Funciona en los dos sentidos. `null` si la serie no tiene alguno de los meses.
 */
export function convertAmount(
  series: PurchasingSeries,
  amount: number,
  from: string,
  to: string
): number | null {
  const base = series.monthly[from];
  const target = to === TODAY ? series.latest : series.monthly[to];
  if (!base || !target) return null;
  return (amount * target) / base;
}
