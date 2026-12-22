"use client";

import { Star } from "lucide-react";
import Link from "next/link";
import type { CotizacionSummary } from "@/lib/types";
import SectionHeader from "@/app/components/layout/SectionHeader";
import VariationBadge from "@/app/components/ui/VariationBadge";
import FavoriteButton from "./FavoriteButton";
import { useFavorites } from "./useFavorites";

/**
 * Saved cotizaciones, first thing on the dashboard. The server does not know
 * them, so it sends every value and a placeholder; CSS keeps the section hidden
 * for whoever has no favorites.
 */
export default function FavoritesPanel({ items }: { items: CotizacionSummary[] }) {
  const { favorites } = useFavorites();

  const saved = favorites?.flatMap((path) => items.find((item) => item.path === path) ?? []);
  if (saved?.length === 0) return null;

  return (
    <section id="favoritos" className="favorites-section mb-8">
      <div className="mb-4">
        <SectionHeader title="Tus favoritos" icon={Star} />
      </div>
      {saved ? (
        <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {saved.map(({ path, nombre, valor, variacion, lowerIsBetter }) => (
            <li
              key={path}
              className="flex items-start justify-between gap-2 rounded-xl border p-4"
              style={{
                background: "var(--bg-card)",
                borderColor: "var(--border-primary)",
                boxShadow: "var(--shadow-card)",
              }}
            >
              <div className="min-w-0">
                <Link
                  href={`/${path}`}
                  prefetch={false}
                  className="block truncate text-sm font-semibold underline-offset-4 hover:underline"
                  style={{ color: "var(--text-secondary)" }}
                >
                  {nombre}
                </Link>
                <p className="my-1 text-lg font-bold tabular-nums" style={{ color: "var(--text-primary)" }}>
                  {valor}
                </p>
                {variacion !== null && <VariationBadge value={variacion} inverseSemantic={lowerIsBetter} />}
              </div>
              <FavoriteButton path={path} nombre={nombre} />
            </li>
          ))}
        </ul>
      ) : (
        <div className="skeleton h-28 w-full" />
      )}
    </section>
  );
}
