"use client";

import { Star } from "lucide-react";
import { useFavorites } from "./useFavorites";

interface FavoriteButtonProps {
  /** Path of the detail page, without the leading slash. */
  path: string;
  nombre: string;
  /** Shows the text next to the star. */
  showLabel?: boolean;
}

/** Star that adds or removes a cotización from the favorites of this browser. */
export default function FavoriteButton({ path, nombre, showLabel = false }: FavoriteButtonProps) {
  const { favorites, toggle } = useFavorites();
  const active = favorites?.includes(path) ?? false;
  const action = active ? "Quitar de favoritos" : "Agregar a favoritos";

  return (
    <button
      type="button"
      aria-pressed={active}
      aria-label={`${nombre}: favorito`}
      title={action}
      onClick={() => toggle(path)}
      className={`metric-info-button inline-flex h-7 shrink-0 items-center justify-center gap-1.5 rounded-md transition-colors hover:bg-[var(--bg-card-hover)] ${
        showLabel ? "border px-3 text-xs font-semibold" : "w-7"
      }`}
      style={{
        color: active ? "var(--color-warning)" : "var(--text-muted)",
        borderColor: "var(--border-primary)",
      }}
    >
      <Star aria-hidden="true" size={15} fill={active ? "currentColor" : "none"} />
      {showLabel && <span style={{ color: "var(--text-secondary)" }}>{action}</span>}
    </button>
  );
}
