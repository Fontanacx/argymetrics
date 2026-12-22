// ---------------------------------------------------------------------------
// Currency & number formatting utilities (Argentine locale)
// ---------------------------------------------------------------------------

const arsFormatter = new Intl.NumberFormat("es-AR", {
  style: "currency",
  currency: "ARS",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const compactFormatter = new Intl.NumberFormat("es-AR", {
  style: "currency",
  currency: "ARS",
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

const percentFormatter = new Intl.NumberFormat("es-AR", {
  style: "decimal",
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
  signDisplay: "always",
});

const pointsFormatter = new Intl.NumberFormat("es-AR", {
  style: "decimal",
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

const unsignedPercentFormatter = new Intl.NumberFormat("es-AR", {
  style: "decimal",
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});

/**
 * Formats a number as Argentine Pesos with 2 decimals.
 * Example: 1415.5 → "$ 1.415,50"
 */
export function formatARS(value: number): string {
  return arsFormatter.format(value).replace(/[\u00A0\u202F]/g, ' ');
}

/**
 * Formats a number as Argentine Pesos with no decimals.
 * Example: 1415.5 → "$ 1.416"
 */
export function formatCompact(value: number): string {
  return compactFormatter.format(value).replace(/[\u00A0\u202F]/g, ' ');
}

/**
 * Formats a number as a signed percentage string.
 * Example: 2.45 → "+2,5%", -1.1 → "-1,1%"
 */
export function formatPercent(value: number): string {
  return `${percentFormatter.format(value)}%`.replace(/[\u00A0\u202F]/g, ' ');
}

/**
 * Formats an integer value (e.g. riesgo pais points).
 * Example: 574 → "574"
 */
export function formatPoints(value: number): string {
  return pointsFormatter.format(value).replace(/[\u00A0\u202F]/g, ' ');
}

/**
 * Formats a percentage without a leading sign.
 * Useful for rates where the sign is not meaningful (poverty, IPC regional).
 * Example: 32.3 → "32,3%"
 */
export function formatPercentUnsigned(value: number): string {
  return `${unsignedPercentFormatter.format(value)}%`.replace(/[\u00A0\u202F]/g, ' ');
}

const rateFormatter = new Intl.NumberFormat("es-AR", { maximumFractionDigits: 2 });

/**
 * Formats an interest rate, where the second decimal matters.
 * Example: 24.15 → "24,15%", 24 → "24%"
 */
export function formatRate(value: number): string {
  return `${rateFormatter.format(value)}%`;
}

/**
 * Formats a USDT amount.
 * Example: 56.6572 → "56,66 USDT"
 */
export function formatUSDT(value: number): string {
  return `${usdFormatter.format(value).replace(/[\u00A0\u202F]/g, ' ')} USDT`;
}

/**
 * Formats a spread between buy and sell prices.
 * Example: (1405, 1425) → "$ 20,00"
 */
export function formatSpread(compra: number, venta: number): string {
  return arsFormatter.format(Math.abs(venta - compra)).replace(/[\u00A0\u202F]/g, ' ');
}

const usdFormatter = new Intl.NumberFormat("es-AR", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/**
 * Formats a USD-denominated value in Argentine locale style.
 * Example: 3250.75 → "US$ 3.250,75"
 */
export function formatUSD(value: number): string {
  return `US$ ${usdFormatter.format(value).replace(/[\u00A0\u202F]/g, ' ')}`;
}
