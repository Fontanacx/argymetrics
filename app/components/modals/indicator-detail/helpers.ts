import type { ChartPoint, IndicatorDetailProps, IndicatorKind } from "./types";

export function buildChartData(props: IndicatorDetailProps, count: number): ChartPoint[] {
  if (props.kind === "dollar") {
    return props.data.slice(-count).map((d) => ({ fecha: d.fecha, value: d.venta }));
  }
  return props.data.slice(-count).map((d) => ({ fecha: d.fecha, value: d.valor }));
}

/**
 * Previous close (dollar only). While the market is open the previous close is
 * the second-to-last entry, otherwise the last one.
 */
export function getPreviousClose(props: IndicatorDetailProps, isOpen: boolean): number | null {
  if (props.kind !== "dollar" || props.data.length < 2) return null;
  return props.data[props.data.length - (isOpen ? 2 : 1)].venta;
}

export function getMarketStatus(kind: IndicatorKind): { text: string; color: string } {
  if (kind === "macro") {
    return { text: "INDEC", color: "var(--color-accent)" };
  }
  const now = new Date();
  const day = now.getDay();
  const hour = now.getHours();
  // Monday = 1, Friday = 5. Hours: 10 to 16:59
  if (day >= 1 && day <= 5 && hour >= 10 && hour < 17) {
    return { text: "Operando", color: "var(--color-positive)" };
  }
  return { text: "Cerrado", color: "var(--color-negative)" };
}
