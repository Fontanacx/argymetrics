import type { DollarWithHistory, DollarHistoryEntry } from "@/lib/types";
import { formatARS } from "@/lib/formatters/currency";
import { CASA_LABELS, WALLET_COLORS } from "@/lib/constants";
import { INDICATOR_DEFINITIONS } from "@/lib/constants/definitions";
import { getCotizacionHref } from "@/lib/constants/cotizaciones";
import { DetailLink, VariationBadge } from "@/app/components/ui";
import FavoriteButton from "@/app/components/favorites/FavoriteButton";
import { SparklineChart } from "@/app/components/charts";
import { InfoButton } from "@/app/components/modals";
import { IndicatorDetail } from "@/app/components/modals";

interface DollarCardProps {
  dollar: DollarWithHistory;
  /** Full history for the info modal; only for casas without a detail page */
  fullHistory?: DollarHistoryEntry[];
}

/**
 * Card displaying a single dollar type with:
 * - Name (linked to its detail page, or with an info modal) and daily variation
 * - Buy (compra) and sell (venta) prices
 * - Spread between buy/sell
 * - 7-day sparkline chart
 */
export default function DollarCard({ dollar, fullHistory }: DollarCardProps) {
  const { rate, history, variacion } = dollar;
  const label = CASA_LABELS[rate.casa] ?? rate.nombre;
  const brandColor = WALLET_COLORS[rate.casa];
  const trendPositive = variacion !== null ? variacion >= 0 : true;
  const definition = INDICATOR_DEFINITIONS[rate.casa] ?? "";
  const href = getCotizacionHref(rate.casa);

  return (
    <article
      className="metric-card flex flex-col gap-3 rounded-xl border p-4 transition-shadow"
      style={{
        background: "var(--bg-card)",
        borderColor: "var(--border-primary)",
        boxShadow: "var(--shadow-card)",
      }}
    >
      {/* Header: name + info + variation */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <h3
            className="text-sm font-semibold tracking-tight"
            style={{ color: brandColor || "var(--text-primary)" }}
          >
            {href ? <DetailLink href={href}>{label}</DetailLink> : label}
          </h3>
          {href && <FavoriteButton path={href.slice(1)} nombre={label} />}
          {!href && (Boolean(fullHistory?.length) || Boolean(definition)) && (
            <InfoButton title={label}>
              <IndicatorDetail
                kind="dollar"
                data={fullHistory || []}
                label={label}
                definition={definition}
                currentRate={{ compra: rate.compra, venta: rate.venta }}
                updateTime={rate.fechaActualizacion}
              />
            </InfoButton>
          )}
        </div>
        <VariationBadge value={variacion} brandColor={brandColor} />
      </div>

      {/* 7-day sparkline */}
      <div className="metric-card-sparkline mt-1 mb-2">
        <SparklineChart data={history} positive={trendPositive} strokeColor={brandColor} />
      </div>

      {/* Comprá / Vendé rows */}
      <div className="flex flex-col gap-1.5 mt-auto">
        {rate.compra > 0 ? (
          <>
            {/* Normal two-sided market: show both compra and venta */}
            <div className="flex justify-between items-center text-sm">
              <span className="font-medium" style={{ color: "var(--text-primary)" }}>Compra</span>
              <span className="metric-card-value font-bold tabular-nums tracking-tight text-base" style={{ color: "var(--text-primary)" }}>
                {formatARS(rate.compra)}
              </span>
            </div>
            {rate.venta > 0 && (
              <div className="flex justify-between items-center text-sm">
                <span className="font-medium" style={{ color: "var(--text-muted)" }}>Venta</span>
                <span className="metric-card-value font-semibold tabular-nums tracking-tight text-base" style={{ color: "var(--text-muted)" }}>
                  {formatARS(rate.venta)}
                </span>
              </div>
            )}
          </>
        ) : (
          /* One-sided market (e.g. Dólar Cripto / USDT): only show venta as primary price */
          <div className="flex justify-between items-center text-sm">
            <span className="font-medium" style={{ color: "var(--text-primary)" }}>Precio</span>
            <span className="metric-card-value font-bold tabular-nums tracking-tight text-base" style={{ color: "var(--text-primary)" }}>
              {rate.venta > 0 ? formatARS(rate.venta) : "—"}
            </span>
          </div>
        )}
      </div>

    </article>
  );
}
