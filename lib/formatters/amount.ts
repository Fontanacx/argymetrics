// ---------------------------------------------------------------------------
// Importes tipeados por el usuario en formato argentino (1.500,50)
// ---------------------------------------------------------------------------

/** Caracteres admitidos mientras se escribe: dígitos, puntos y una coma decimal. */
export function isAmountInput(text: string): boolean {
  return /^[\d.]*(,\d*)?$/.test(text);
}

/**
 * Interpreta un importe escrito en formato argentino.
 *
 * - Con coma, la coma es el decimal y los puntos son miles: "1.500,50" → 1500.5
 * - Puntos que agrupan de a tres son miles: "1.500" → 1500, "1.500.000" → 1500000
 * - Un único punto que no agrupa de a tres es decimal (teclados sin coma):
 *   "1.5" → 1.5, "0.500" → 0.5
 *
 * @returns El número, o 0 si el texto está vacío o no es válido.
 */
export function parseAmountInput(text: string): number {
  if (!isAmountInput(text) || !/\d/.test(text)) return 0;

  const dots = text.split(".").length - 1;
  const isDecimalDot =
    !text.includes(",") && dots === 1 && !/^[1-9]\d{0,2}\.\d{3}$/.test(text);

  const normalized = isDecimalDot ? text : text.replace(/\./g, "").replace(",", ".");
  const value = Number(normalized);
  return Number.isFinite(value) ? value : 0;
}

/**
 * Formatea un número para volver a cargarlo en el input, sin separador de
 * miles. Los valores menores a 1 conservan más decimales para no quedar en 0.
 */
export function formatAmountInput(value: number): string {
  if (!Number.isFinite(value) || value <= 0) return "";
  return new Intl.NumberFormat("es-AR", {
    useGrouping: false,
    maximumFractionDigits: value < 1 ? 6 : 2,
  }).format(value);
}
