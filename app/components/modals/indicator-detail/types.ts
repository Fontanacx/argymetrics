import type { DollarHistoryEntry } from "@/lib/types";

interface DollarDetailProps {
  kind: "dollar";
  data: DollarHistoryEntry[];
  currentRate?: { compra: number; venta: number };
}

export type MacroFormat = "percent" | "ars";

interface MacroDetailProps {
  kind: "macro";
  data: { fecha: string; valor: number }[];
  /** Percentages for salaries/activity/poverty, ARS for baskets. */
  format: MacroFormat;
}

/**
 * The modal only covers what has no detail page: wallet dollars and the monthly
 * INDEC series. Everything else lives in the COTIZACIONES registry.
 */
export type IndicatorDetailProps = (DollarDetailProps | MacroDetailProps) & {
  label: string;
  definition: string;
  updateTime?: string;
};

export type IndicatorKind = IndicatorDetailProps["kind"];

export type RangeOption = { value: string; label: string; days: number };

export interface ChartPoint {
  fecha: string;
  value?: number;
  range?: number[];
  piso?: number;
  techo?: number;
  oficial?: number;
}
