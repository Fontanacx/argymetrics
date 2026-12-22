import type { MarketIndex } from "@/lib/types";
import { formatRelativeTime, formatDateOnly, formatDateTime } from "@/lib/formatters/date";
import { formatValueAs } from "@/lib/formatters/value";
import { DetailLink, VariationBadge } from "@/app/components/ui";
import FavoriteButton from "@/app/components/favorites/FavoriteButton";
import { SparklineChart } from "@/app/components/charts";
import { getCotizacionHref } from "@/lib/constants/cotizaciones";
import { MERVAL_SYMBOL } from "@/lib/constants/display";
import { downsample, isStale } from "@/lib/utils/history";

export default function IndexCard({ index }: { index: MarketIndex }) {
  const { symbol, name, value, variation, high, low, history, updatedAt } = index;
  const href = getCotizacionHref(symbol);
  const trendPositive = variation !== null ? variation >= 0 : true;


  return (
    <article
      className="metric-card flex flex-col gap-3 rounded-xl border p-4 transition-shadow h-full"
      style={{
        background: "var(--bg-card)",
        borderColor: "var(--border-primary)",
        boxShadow: "var(--shadow-card)",
      }}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex flex-col gap-0.5 min-w-0 flex-1">
          <div className="flex items-center flex-wrap gap-1 min-w-0 pr-1">
            <h3
              className="text-sm font-bold tracking-tight uppercase leading-tight"
              style={{ color: "var(--text-primary)" }}
            >
              {href ? <DetailLink href={href}>{name}</DetailLink> : name}
            </h3>
          </div>
          <span
            className="metric-card-subtitle text-xs font-medium truncate w-full"
            style={{ color: "var(--text-muted)" }}
            title={name}
          >
            {isStale(updatedAt, new Date())
              ? `Sin actualizar desde el ${formatDateOnly(updatedAt.slice(0, 10))}`
              : symbol === MERVAL_SYMBOL
                ? "BYMA"
                : symbol}
          </span>
        </div>
        <div className="flex shrink-0 flex-col items-end gap-1">
          <VariationBadge value={variation} />
          {href && <FavoriteButton path={href.slice(1)} nombre={name} />}
        </div>
      </div>

      <div className="metric-card-sparkline mt-1 mb-2">
        <SparklineChart
          data={downsample(history, 52)}
          positive={trendPositive}
          strokeColor="var(--color-accent)"
          dataKey="valor"
          formatType="index"
        />
      </div>

      <div
        className="flex flex-col gap-1 mt-auto pt-2 border-t"
        style={{ borderColor: "var(--border-subtle)" }}
      >
        <div className="flex justify-between items-baseline">
          <span
            className="metric-card-value text-xl font-bold tabular-nums tracking-tight"
            style={{ color: "var(--text-primary)" }}
          >
            {formatValueAs(value, "index")}
          </span>
        </div>
        <div className="metric-card-extra flex flex-col sm:flex-row sm:justify-between items-start sm:items-center text-[10px] mt-1 gap-1.5 sm:gap-2">
          <div className="flex flex-col sm:flex-row gap-x-2 gap-y-0.5 min-w-0 overflow-hidden">
            <span className="truncate" style={{ color: "var(--text-muted)" }}>
              Min{" "}
              <span
                className="font-semibold"
                style={{ color: "var(--text-primary)" }}
              >
                {formatValueAs(low, "index")}
              </span>
            </span>
            <span className="truncate" style={{ color: "var(--text-muted)" }}>
              Max{" "}
              <span
                className="font-semibold"
                style={{ color: "var(--text-primary)" }}
              >
                {formatValueAs(high, "index")}
              </span>
            </span>
          </div>
          <span
            className="shrink-0 max-sm:self-end"
            style={{ color: "var(--text-muted)", fontSize: "9px" }}
            title={`Actualizado: ${formatDateTime(updatedAt)}`}
          >
            {formatRelativeTime(updatedAt)}
          </span>
        </div>
      </div>
    </article>
  );
}
