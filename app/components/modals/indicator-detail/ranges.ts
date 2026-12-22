import type { IndicatorKind, RangeOption } from "./types";

const DOLLAR_RANGES: RangeOption[] = [
  { value: "24h", label: "24H", days: 2 },
  { value: "7d", label: "7D", days: 7 },
  { value: "30d", label: "30D", days: 30 },
  { value: "90d", label: "90D", days: 90 },
  { value: "1y", label: "1A", days: 365 },
];

const MACRO_RANGES: RangeOption[] = [
  { value: "12m", label: "12M", days: 12 },
  { value: "24m", label: "24M", days: 24 },
  { value: "all", label: "Todo", days: 9999 },
];

/** Range presets for each indicator kind (macro uses monthly data). */
export function getRanges(kind: IndicatorKind): RangeOption[] {
  return kind === "macro" ? MACRO_RANGES : DOLLAR_RANGES;
}

/** Dollar charts default to the first tab; macro ones to the second. */
export function getDefaultRange(kind: IndicatorKind, ranges: RangeOption[]): string {
  return kind === "dollar" ? ranges[0].value : (ranges[1]?.value ?? ranges[0].value);
}
