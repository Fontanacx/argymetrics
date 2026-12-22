import type { ValueFormat } from "../types";
import { formatARS, formatPercentUnsigned, formatPoints, formatUSD } from "./currency";

const decimalFormatter = new Intl.NumberFormat("es-AR", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/** Formats a value in its own unit. Example: (180300, "krw") → "₩ 180.300" */
export function formatValueAs(value: number, format: ValueFormat): string {
  switch (format) {
    case "ars":
      return formatARS(value);
    case "usd":
      return formatUSD(value);
    case "krw":
      return `₩ ${formatPoints(value)}`;
    case "usdMillions":
      return `US$ ${formatPoints(value)} M`;
    case "percent":
      return formatPercentUnsigned(value);
    case "points":
      return `${formatPoints(value)} pts`;
    case "index":
      return `${decimalFormatter.format(value)} pts`;
  }
}

/** Short version for chart axes, without unnecessary decimals. */
export function formatAxisAs(value: number, format: ValueFormat): string {
  const text = value.toLocaleString("es-AR", { maximumFractionDigits: 2 });
  if (format === "percent") return `${text}%`;
  if (format === "ars") return `$${text}`;
  if (format === "usd") return `US$ ${text}`;
  if (format === "krw") return `₩ ${text}`;
  return text;
}
