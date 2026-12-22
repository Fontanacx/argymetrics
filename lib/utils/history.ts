import { shiftISODate } from "./time-travel";

/**
 * Agrega el valor en vivo a una serie ascendente, para que el último punto del
 * gráfico coincida con el valor destacado. Reemplaza la entrada del mismo día y
 * se ignora si la serie ya tiene un dato posterior.
 */
export function withLatest<T extends { fecha: string }>(history: T[], latest: T | null): T[] {
  if (!latest) return history;
  const last = history[history.length - 1];
  if (last && last.fecha > latest.fecha) return history;
  return last?.fecha === latest.fecha ? [...history.slice(0, -1), latest] : [...history, latest];
}

/**
 * Indica si un dato diario quedó viejo porque su fuente dejó de publicarlo. El
 * margen cubre fines de semana largos y feriados encadenados.
 */
export function isStale(fecha: string, now: Date, maxDays = 10): boolean {
  return now.getTime() - Date.parse(fecha) > maxDays * 86_400_000;
}

/** Reduce una serie a `max` puntos equiespaciados, conservando los extremos. */
export function downsample<T>(history: T[], max: number): T[] {
  if (history.length <= max || max < 2) return history;
  const step = (history.length - 1) / (max - 1);
  return Array.from({ length: max }, (_, i) => history[Math.round(i * step)]);
}

/** Entradas de los últimos `days` días calendario, contados desde el último dato. */
export function lastDays<T extends { fecha: string }>(history: T[], days: number): T[] {
  const last = history[history.length - 1];
  if (!last) return [];
  const from = shiftISODate(last.fecha, -days);
  return history.filter((entry) => entry.fecha >= from);
}

/** Descarta sábados y domingos: las fuentes repiten el valor del viernes. */
export function withoutWeekends<T extends { fecha: string }>(history: T[]): T[] {
  return history.filter((entry) => {
    const day = new Date(`${entry.fecha}T12:00:00Z`).getUTCDay();
    return day !== 0 && day !== 6;
  });
}
