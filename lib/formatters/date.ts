// ---------------------------------------------------------------------------
// Date & time formatting utilities (Argentine locale)
// ---------------------------------------------------------------------------

const fullDateFormatter = new Intl.DateTimeFormat("es-AR", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
  timeZone: "America/Argentina/Buenos_Aires",
});

const shortDateFormatter = new Intl.DateTimeFormat("es-AR", {
  day: "2-digit",
  month: "2-digit",
  timeZone: "America/Argentina/Buenos_Aires",
});

/**
 * Returns a human-readable relative time string in Spanish.
 * Examples: "hace 2 min", "hace 1 hora", "hace 3 horas"
 */
export function formatRelativeTime(dateStr: string): string {
  const date = new Date(dateStr);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffSec = Math.floor(diffMs / 1000);

  if (diffSec < 60) return "hace un momento";
  if (diffSec < 3600) {
    const mins = Math.floor(diffSec / 60);
    return `hace ${mins} min`;
  }
  if (diffSec < 86400) {
    const hours = Math.floor(diffSec / 3600);
    return `hace ${hours} ${hours === 1 ? "hora" : "horas"}`;
  }

  const days = Math.floor(diffSec / 86400);
  return `hace ${days} ${days === 1 ? "día" : "días"}`;
}

/**
 * Formats a date string as a full date/time for tooltips.
 * Example: "16/03/2026, 15:42"
 *
 * Si el string es date-only ("YYYY-MM-DD") no tiene hora significativa, así que
 * devuelve solo la fecha. Además JS interpretaría medianoche UTC, que al pasar a
 * hora de Buenos Aires (UTC-3) retrocede al día anterior, por lo que anclamos a
 * mediodía para preservar el día correcto.
 */
export function formatDateTime(dateStr: string): string {
  if (/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    return formatDateOnly(dateStr);
  }
  return fullDateFormatter.format(new Date(dateStr));
}

/**
 * Formats a date string as a short date (day/month, es-AR).
 * Example: "16/3"
 */
export function formatShortDate(dateStr: string): string {
  // Date-only ("YYYY-MM-DD") se parsea como medianoche UTC, que en hora de
  // Buenos Aires (UTC-3) cae el día anterior. Anclamos a mediodía UTC.
  const date = /^\d{4}-\d{2}-\d{2}$/.test(dateStr)
    ? new Date(`${dateStr}T12:00:00Z`)
    : new Date(dateStr);
  return shortDateFormatter.format(date);
}

/**
 * Formats a month-end date string as "Mes de Año" in Spanish.
 * Used for inflation data where fecha represents an entire month.
 * Example: "2026-01-31" → "Enero de 2026"
 */
export function formatMonthYear(dateStr: string): string {
  const date = new Date(dateStr + "T12:00:00");
  const formatter = new Intl.DateTimeFormat("es-AR", {
    month: "long",
    year: "numeric",
    timeZone: "America/Argentina/Buenos_Aires",
  });
  const result = formatter.format(date);
  // Capitalize first letter
  return result.charAt(0).toUpperCase() + result.slice(1);
}

/**
 * Formats an INDEC semester period.
 * Example: "20261S" → "1er semestre 2026"
 */
export function formatSemesterPeriod(period: string): string {
  const match = /^(\d{4})([12])S$/.exec(period);
  if (!match) return period;
  const [, year, semester] = match;
  return `${semester === "1" ? "1er" : "2do"} semestre ${year}`;
}

/**
 * Formats a date string as a date-only string (no time).
 * Example: "2026-03-13" → "13/03/2026"
 */
export function formatDateOnly(dateStr: string): string {
  const date = new Date(dateStr + "T12:00:00");
  return new Intl.DateTimeFormat("es-AR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    timeZone: "America/Argentina/Buenos_Aires",
  }).format(date);
}

/**
 * Formats a date-only string as a long date (es-AR).
 * Example: "2026-12-21" → "lunes, 21 de diciembre de 2026"
 */
export function formatLongDate(dateStr: string): string {
  return new Intl.DateTimeFormat("es-AR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "America/Argentina/Buenos_Aires",
  }).format(new Date(`${dateStr}T12:00:00Z`));
}

/**
 * Formats a date/time string as HH:MM (24-hour, es-AR, Argentine timezone).
 * Used for the 24H chart X-axis in the IndicatorDetail modal.
 * Example: "2026-03-26T14:30:00" → "14:30"
 */
export function formatTime(dateStr: string): string {
  return new Intl.DateTimeFormat("es-AR", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "America/Argentina/Buenos_Aires",
  }).format(new Date(dateStr));
}
