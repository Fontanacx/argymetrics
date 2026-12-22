/**
 * Primera fecha consultable en el Resumen (`/insights?date=`): el inicio de la
 * serie más corta que usa, la del dólar cripto en ArgentinaDatos.
 */
export const MIN_TIME_TRAVEL_DATE = "2023-02-07";

/** Suma (o resta) días calendario a una fecha ISO `YYYY-MM-DD`. */
export function shiftISODate(dateISO: string, days: number): string {
  const date = new Date(`${dateISO}T12:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

/**
 * Valida el parámetro `date` de la URL.
 *
 * @returns La fecha si es un día real entre `MIN_TIME_TRAVEL_DATE` y ayer;
 *          `null` en cualquier otro caso (hoy se muestra con datos en vivo).
 */
export function parseTimeTravelDate(
  value: string | string[] | undefined,
  today: string
): string | null {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;

  // Descarta días inexistentes: "2026-02-30" se normaliza a otra fecha.
  const parsed = new Date(`${value}T12:00:00Z`);
  if (Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== value) return null;

  return value >= MIN_TIME_TRAVEL_DATE && value < today ? value : null;
}

/**
 * Último valor de una serie ascendente en `target` o antes, con su variación
 * porcentual contra la entrada previa. `null` si la serie no llega a esa fecha.
 */
export function findValueAsOf<T extends { fecha: string }>(
  history: T[],
  target: string,
  getValue: (entry: T) => number
): { value: number; variation: number | null } | null {
  for (let i = history.length - 1; i >= 0; i--) {
    if (history[i].fecha > target) continue;
    const value = getValue(history[i]);
    const previous = i > 0 ? getValue(history[i - 1]) : 0;
    return { value, variation: previous > 0 ? ((value - previous) / previous) * 100 : null };
  }
  return null;
}

/** Brecha porcentual blue/oficial (venta) vigente en una fecha, o `null`. */
export function computeBrechaAsOf(
  blue: { fecha: string; venta: number }[],
  oficial: { fecha: string; venta: number }[],
  target: string
): number | null {
  const b = findValueAsOf(blue, target, (e) => e.venta);
  const o = findValueAsOf(oficial, target, (e) => e.venta);
  if (!b || !o || o.value <= 0) return null;
  return ((b.value - o.value) / o.value) * 100;
}
