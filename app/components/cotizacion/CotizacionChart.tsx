"use client";

import { useState } from "react";
import type { BandaHistoryEntry, ValueFormat } from "@/lib/types";
import { computeMetrics } from "@/lib/formatters/metrics";
import { formatMonthYear, formatShortDate } from "@/lib/formatters/date";
import { formatAxisAs, formatValueAs } from "@/lib/formatters/value";
import { lastDays } from "@/lib/utils/history";
import { IndicatorChart } from "@/app/components/modals/indicator-detail/IndicatorChart";
import { BandasMetricCards, MetricCards } from "@/app/components/modals/indicator-detail/MetricCards";
import { RangeSelector } from "@/app/components/modals/indicator-detail/RangeSelector";
import type { RangeOption } from "@/app/components/modals/indicator-detail/types";

export type ChartSeries =
  | { kind: "bandas"; points: BandaHistoryEntry[]; mayorista?: number }
  | {
      kind: "line";
      points: { fecha: string; value: number }[];
      format: ValueFormat;
      /** Whether a rise is painted green, red or with the accent color. */
      trend: "up-is-good" | "up-is-bad" | "neutral";
      monthly?: boolean;
    };

const DAILY_RANGES: RangeOption[] = [
  { value: "7d", label: "7D", days: 7 },
  { value: "1m", label: "1M", days: 30 },
  { value: "3m", label: "3M", days: 91 },
  { value: "6m", label: "6M", days: 182 },
  { value: "1y", label: "1A", days: 366 },
];

const MONTHLY_RANGES: RangeOption[] = [
  { value: "1y", label: "12M", days: 340 },
  { value: "2y", label: "24M", days: 705 },
  { value: "all", label: "Todo", days: 36_500 },
];

/** Bands only have six months of history. */
const BANDAS_RANGES = DAILY_RANGES.filter((r) => r.value !== "7d" && r.value !== "1y");

function getStrokeColor(trend: "up-is-good" | "up-is-bad" | "neutral", rises: boolean): string {
  if (trend === "neutral") return "var(--color-accent)";
  return rises === (trend === "up-is-good") ? "var(--color-positive)" : "var(--color-negative)";
}

/** Range selector, metrics and chart of a detail page. */
export default function CotizacionChart({ label, series }: { label: string; series: ChartSeries }) {
  const isBandas = series.kind === "bandas";
  const monthly = series.kind === "line" && series.monthly === true;
  const ranges = isBandas ? BANDAS_RANGES : monthly ? MONTHLY_RANGES : DAILY_RANGES;
  const [range, setRange] = useState(monthly ? "2y" : "3m");
  const days = ranges.find((r) => r.value === range)?.days ?? ranges[0].days;

  const selector = <RangeSelector ranges={ranges} value={range} onChange={setRange} />;

  if (series.kind === "bandas") {
    const points = lastDays(series.points, days);
    return (
      <div className="flex h-[460px] flex-col gap-4">
        {selector}
        <BandasMetricCards data={points} cotizacionActual={series.mayorista} />
        <IndicatorChart
          variant="bandas"
          label={label}
          chartData={points.map((p) => ({ ...p, range: [p.piso, p.techo] }))}
          strokeColor="var(--color-accent)"
          formatLabel={formatShortDate}
          formatValue={(v) => formatValueAs(v, "ars")}
          formatAxis={(v) => formatAxisAs(v, "ars")}
        />
      </div>
    );
  }

  const { format, trend } = series;
  const points = lastDays(series.points, days);
  const metrics = computeMetrics(points.map((p) => p.value));
  const formatValue = (v: number) => formatValueAs(v, format);

  return (
    <div className="flex h-[460px] flex-col gap-4">
      {selector}
      {metrics && (
        <MetricCards
          metrics={metrics}
          formatValue={formatValue}
          kind={monthly ? "macro" : trend === "up-is-bad" ? "riesgo" : "dollar"}
          currentValue={points[points.length - 1]?.value}
        />
      )}
      <IndicatorChart
        variant={monthly ? "step" : "area"}
        label={label}
        chartData={points}
        strokeColor={getStrokeColor(trend, (metrics?.changePercent ?? 0) >= 0)}
        formatLabel={monthly ? formatMonthYear : formatShortDate}
        formatValue={formatValue}
        formatAxis={(v) => formatAxisAs(v, format)}
      />
    </div>
  );
}
