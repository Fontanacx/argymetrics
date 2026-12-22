import { ENTITY_LOGO_SOURCES } from "@/lib/constants/banks";

/**
 * Dirección https de un logo, o `null` si no viene de un origen permitido: el
 * optimizador de imágenes rechaza cualquier otro.
 */
export function parseEntityLogo(value: unknown): string | null {
  if (typeof value !== "string" || !URL.canParse(value)) return null;
  const { hostname, pathname } = new URL(value);
  const allowed = ENTITY_LOGO_SOURCES.some((s) => s.hostname === hostname && pathname.startsWith(s.path));
  return allowed ? `https://${hostname}${pathname}` : null;
}
