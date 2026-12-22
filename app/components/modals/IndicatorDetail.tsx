"use client";

import { useState } from "react";
import { computeMetrics } from "@/lib/formatters/metrics";
import { formatARS } from "@/lib/formatters/currency";
import { formatShortDate, formatMonthYear } from "@/lib/formatters/date";
import { formatAxisAs, formatValueAs } from "@/lib/formatters/value";
import { buildChartData, getMarketStatus, getPreviousClose } from "./indicator-detail/helpers";
import { getDefaultRange, getRanges } from "./indicator-detail/ranges";
import { IndicatorChart } from "./indicator-detail/IndicatorChart";
import { MetricCards } from "./indicator-detail/MetricCards";
import { RangeSelector } from "./indicator-detail/RangeSelector";
import {
  CurrentValueTile,
  PreviousCloseTile,
  UpdateTime,
} from "./indicator-detail/SummaryTiles";
import type { IndicatorDetailProps } from "./indicator-detail/types";

/**
 * Modal content for wallet dollars and INDEC series: definition, chart and
 * metrics. Indicators with a detail page link to it instead.
 */
export default function IndicatorDetail(props: IndicatorDetailProps) {
  const ranges = getRanges(props.kind);
  const [rangeValue, setRangeValue] = useState(getDefaultRange(props.kind, ranges));

  const activeRange = ranges.find((r) => r.value === rangeValue) ?? ranges[0];

  const chartData = buildChartData(props, activeRange.days);
  const values = chartData.map((d) => d.value as number);
  const metrics = computeMetrics(values);

  const format = props.kind === "macro" ? props.format : "ars";
  const formatValue = (v: number) => formatValueAs(v, format);
  const marketStatus = getMarketStatus(props.kind);
  const previousClose = getPreviousClose(props, marketStatus.text === "Operando");

  const rises = metrics ? metrics.changePercent >= 0 : true;
  const strokeColor =
    props.kind === "macro"
      ? "var(--color-accent)"
      : rises
        ? "var(--color-positive)"
        : "var(--color-negative)";

  const currentRate = props.kind === "dollar" ? props.currentRate : undefined;

  return (
    <div className="flex flex-col h-full space-y-4">
      {/* Definition */}
      <p className="text-sm leading-relaxed" style={{ color: "var(--text-secondary)" }}>
        {props.definition}
      </p>

      {/* Current Value, Spread & Market Status */}
      <CurrentValueTile
        kind={props.kind}
        valueText={
          currentRate ? formatARS(currentRate.venta) : formatValue(values[values.length - 1] ?? 0)
        }
        spread={currentRate ? currentRate.venta - currentRate.compra : undefined}
        marketStatus={marketStatus}
      />

      <RangeSelector ranges={ranges} value={rangeValue} onChange={setRangeValue} />

      {metrics && (
        <MetricCards
          metrics={metrics}
          formatValue={formatValue}
          kind={props.kind}
          currentValue={values[values.length - 1]}
        />
      )}

      {previousClose !== null && <PreviousCloseTile valueText={formatValue(previousClose)} />}

      <IndicatorChart
        variant="area"
        label={props.label}
        chartData={chartData}
        strokeColor={strokeColor}
        formatLabel={props.kind === "macro" ? formatMonthYear : formatShortDate}
        formatValue={formatValue}
        formatAxis={(v) => formatAxisAs(v, format)}
        previousClose={previousClose}
      />

      {/* Update Time */}
      {props.updateTime && <UpdateTime updateTime={props.updateTime} />}
    </div>
  );
}
