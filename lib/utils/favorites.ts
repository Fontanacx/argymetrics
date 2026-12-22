/** Clave de localStorage; también la lee el script inicial de `app/layout.tsx`. */
export const FAVORITES_KEY = "argymetrics-favorites";

/** Interpreta lo guardado. Ante cualquier formato inesperado, sin favoritos. */
export function parseFavorites(raw: string | null): string[] {
  if (!raw) return [];
  try {
    const value: unknown = JSON.parse(raw);
    if (!Array.isArray(value)) return [];
    return [...new Set(value.filter((item): item is string => typeof item === "string"))];
  } catch {
    return [];
  }
}

/** Agrega la ruta al final o la quita si ya estaba. */
export function toggleFavorite(favorites: string[], path: string): string[] {
  return favorites.includes(path)
    ? favorites.filter((item) => item !== path)
    : [...favorites, path];
}
