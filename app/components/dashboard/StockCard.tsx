import type { StockData } from "@/lib/types";
import { formatValueAs } from "@/lib/formatters/value";
import { formatRelativeTime, formatDateTime } from "@/lib/formatters/date";
import { DetailLink, VariationBadge } from "@/app/components/ui";
import FavoriteButton from "@/app/components/favorites/FavoriteButton";
import { SparklineChart } from "@/app/components/charts";
import { getCotizacionHref } from "@/lib/constants/cotizaciones";
import { STOCK_DISPLAY_SYMBOLS, getCompanyLogoUrl, getStockCurrency } from "@/lib/constants/display";
import { downsample } from "@/lib/utils/history";

/** Enough points for a 40px sparkline of the last year. */
const SPARKLINE_POINTS = 52;

export default function StockCard({ stock }: { stock: StockData }) {
  const { symbol, name, price, variation, high, low, history } = stock;
  const trendPositive = variation !== null ? variation >= 0 : true;

  const currency = getStockCurrency(symbol);
  const formatPrice = (value: number) => formatValueAs(value, currency);
  const href = getCotizacionHref(symbol);

  const displaySymbol = STOCK_DISPLAY_SYMBOLS[symbol] ?? symbol.replace(/\.[A-Z]+$/, "");
  const logoUrl = getCompanyLogoUrl(symbol);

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
            {logoUrl && (
              // eslint-disable-next-line @next/next/no-img-element -- third-party logo hosts are not in next.config remotePatterns; tiny 36px icon, next/image optimization adds no value
              <img
                src={logoUrl}
                alt=""
                width={36}
                height={36}
                loading="lazy"
                decoding="async"
                className="metric-card-avatar shrink-0 rounded-md"
                style={{ width: 36, height: 36 }}
              />
            )}
            <h3 className="text-sm font-bold tracking-tight uppercase leading-tight" style={{ color: "var(--text-primary)" }}>
              {href ? <DetailLink href={href}>{displaySymbol}</DetailLink> : displaySymbol}
            </h3>
          </div>
          <span className="metric-card-subtitle text-xs font-medium truncate w-full" style={{ color: "var(--text-muted)" }} title={name}>
            {name}
          </span>
        </div>
        <div className="flex shrink-0 flex-col items-end gap-1">
          <VariationBadge value={variation} />
          {href && <FavoriteButton path={href.slice(1)} nombre={name} />}
        </div>
      </div>

      <div className="metric-card-sparkline mt-1 mb-2">
        <SparklineChart
          data={downsample(history, SPARKLINE_POINTS)}
          positive={trendPositive}
          strokeColor="var(--color-accent)"
          dataKey="valor"
          formatType={currency === "ars" ? "dollar" : currency === "usd" ? "crypto" : "index"}
        />
      </div>

      <div className="flex flex-col gap-1 mt-auto pt-2 border-t" style={{ borderColor: "var(--border-subtle)" }}>
        <div className="flex justify-between items-baseline">
           <span className="metric-card-value text-xl font-bold tabular-nums tracking-tight" style={{ color: "var(--text-primary)" }}>
            {formatPrice(price)}
           </span>
        </div>
        <div className="metric-card-extra flex flex-col sm:flex-row sm:justify-between items-start sm:items-center text-[10px] mt-1 gap-1.5 sm:gap-2">
          <div className="flex flex-col sm:flex-row gap-x-2 gap-y-0.5 min-w-0 overflow-hidden">
            <span className="truncate" style={{ color: "var(--text-muted)" }}>Min <span className="font-semibold" style={{ color: "var(--text-primary)" }}>{formatPrice(low)}</span></span>
            <span className="truncate" style={{ color: "var(--text-muted)" }}>Max <span className="font-semibold" style={{ color: "var(--text-primary)" }}>{formatPrice(high)}</span></span>
          </div>
          <span className="shrink-0 max-sm:self-end" style={{ color: "var(--text-muted)", fontSize: "9px" }} title={`Actualizado: ${formatDateTime(stock.updatedAt)}`}>
            {formatRelativeTime(stock.updatedAt)}
          </span>
        </div>
      </div>
    </article>
  );
}
