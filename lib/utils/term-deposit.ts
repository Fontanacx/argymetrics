import type { PurchasingSeries } from "@/lib/types";
import { convertAmount } from "./purchasing-power";

const DAYS_PER_YEAR = 365;

/** Días de un mes `YYYY-MM`. */
function daysInMonth(month: string): number {
  return new Date(Date.UTC(Number(month.slice(0, 4)), Number(month.slice(5, 7)), 0)).getUTCDate();
}

/**
 * Valor de 1 peso puesto a plazo fijo y renovado con intereses cada mes, a la
 * tasa promedio de ese mes.
 *
 * @param rates TNA diaria como fracción (0.22 = 22%), ascendente por fecha.
 */
export function buildDepositIndex(rates: { fecha: string; valor: number }[]): Record<string, number> {
  const months = new Map<string, number[]>();
  for (const { fecha, valor } of rates) {
    const month = fecha.slice(0, 7);
    months.set(month, [...(months.get(month) ?? []), valor]);
  }

  const index: Record<string, number> = {};
  let level = 1;
  for (const [month, values] of months) {
    // El nivel de un mes todavía no incluye los intereses de ese mes.
    index[month] = Number(level.toPrecision(8));
    const tna = values.reduce((sum, v) => sum + v, 0) / values.length;
    level *= 1 + (tna * daysInMonth(month)) / DAYS_PER_YEAR;
  }
  return index;
}

/** Interés de un plazo fijo tradicional, sin renovación. */
export function depositInterest(amount: number, tna: number, days = 30): number {
  return (amount * tna * days) / DAYS_PER_YEAR;
}

export interface ReturnRow {
  key: PurchasingSeries["key"] | "pesos";
  /** Monto final en pesos. */
  value: number;
  /** Rendimiento nominal, en %. */
  nominal: number;
  /** Rendimiento por encima (o debajo) de la inflación, en %. */
  real: number;
}

/**
 * Resultado de cada alternativa entre dos meses, de mejor a peor. Incluye la
 * inflación como referencia y los pesos sin invertir. `[]` si falta el IPC.
 */
export function compareReturns(
  series: PurchasingSeries[],
  amount: number,
  from: string,
  to: string
): ReturnRow[] {
  const ipc = series.find((s) => s.key === "ipc");
  const inflation = ipc ? convertAmount(ipc, amount, from, to) : null;
  if (!inflation) return [];

  const row = (key: ReturnRow["key"], value: number): ReturnRow => ({
    key,
    value,
    nominal: (value / amount - 1) * 100,
    real: (value / inflation - 1) * 100,
  });

  return [
    row("pesos", amount),
    ...series.flatMap((s) => {
      const value = convertAmount(s, amount, from, to);
      return value === null ? [] : [row(s.key, value)];
    }),
  ].sort((a, b) => b.value - a.value);
}
