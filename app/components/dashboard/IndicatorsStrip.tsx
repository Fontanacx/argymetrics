import { AlertTriangle, Percent, Coins, Droplet, Flame, Landmark } from "lucide-react";
import type { RiesgoPais, InflacionMensual, RiesgoPaisHistoryEntry, CommodityQuote, ReservasBCRA, ReservasHistoryEntry } from "@/lib/types";
import { formatPoints, formatPercentUnsigned, formatUSD } from "@/lib/formatters/currency";
import { formatDateOnly, formatMonthYear } from "@/lib/formatters/date";
import { getCotizacionHref } from "@/lib/constants/cotizaciones";
import IndicatorCard from "./IndicatorCard";
import VariationBadge from "../ui/VariationBadge";

interface IndicatorsStripProps {
  riesgoPais: RiesgoPais | null;
  inflacion: InflacionMensual | null;
  riesgoHistory?: RiesgoPaisHistoryEntry[];
  inflacionHistory?: InflacionMensual[];
  commodities?: CommodityQuote[];
  goldHistory?: { fecha: string; valor: number }[];
  brentHistory?: { fecha: string; valor: number }[];
  gasHistory?: { fecha: string; valor: number }[];
  reservas?: ReservasBCRA | null;
  reservasHistory?: ReservasHistoryEntry[];
}

function CommodityChangeBadge({ changePercent }: { changePercent: number }) {
  return <VariationBadge value={changePercent} />;
}

function RiesgoChangeBadge({ changePercent }: { changePercent: number }) {
  // A lower country risk is good news.
  return <VariationBadge value={changePercent} inverseSemantic />;
}

/**
 * Horizontal strip showing key economic indicators.
 * Uses IndicatorCard for each item to avoid code duplication.
 * Includes Riesgo Pais, Inflacion, Oro, Petroleo Brent, and Gas Natural.
 */
export default function IndicatorsStrip({
  riesgoPais,
  inflacion,
  riesgoHistory,
  inflacionHistory,
  commodities = [],
  goldHistory,
  brentHistory,
  gasHistory,
  reservas,
  reservasHistory = [],
}: IndicatorsStripProps) {
  const gold = commodities.find((c) => c.name === "ORO");
  const brent = commodities.find((c) => c.name === "PETROLEO BRENT");
  const gas = commodities.find((c) => c.name === "GAS NATURAL");

  const isRiesgoTrendPositive =
    riesgoHistory && riesgoHistory.length >= 2
      ? riesgoHistory[riesgoHistory.length - 1].valor <= riesgoHistory[riesgoHistory.length - 2].valor
      : true;

  const isInflacionTrendPositive =
    inflacionHistory && inflacionHistory.length >= 2
      ? inflacionHistory[inflacionHistory.length - 1].valor <= inflacionHistory[inflacionHistory.length - 2].valor
      : true;

  const isGoldTrendPositive = gold ? gold.changePercent >= 0 : true;
  const isBrentTrendPositive = brent ? brent.changePercent >= 0 : true;
  const isGasTrendPositive = gas ? gas.changePercent >= 0 : true;

  const isReservasTrendPositive =
    reservasHistory.length >= 2
      ? reservasHistory[reservasHistory.length - 1].valor >= reservasHistory[reservasHistory.length - 2].valor
      : true;

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {/* Riesgo Pais */}
      <IndicatorCard
        icon={<AlertTriangle size={20} />}
        iconBg="var(--color-negative-bg)"
        iconColor="var(--color-negative)"
        label="Riesgo País"
        value={riesgoPais ? `${formatPoints(riesgoPais.valor)} pts` : ""}
        dateLabel={riesgoPais ? `Datos al ${formatDateOnly(riesgoPais.fecha)}` : undefined}
        href={getCotizacionHref("riesgo-pais")}
        sparkline={
          riesgoHistory && riesgoHistory.length > 0
            ? {
                data: riesgoHistory,
                positive: isRiesgoTrendPositive,
                label: "Riesgo Pais",
                formatType: "riesgo",
                dataKey: "valor",
              }
            : undefined
        }
      >
        {riesgoPais && typeof riesgoPais.variacion === "number" && (
          <RiesgoChangeBadge changePercent={riesgoPais.variacion} />
        )}
      </IndicatorCard>

      {/* Inflacion */}
      <IndicatorCard
        icon={<Percent size={20} />}
        iconBg="var(--color-accent-light)"
        iconColor="var(--color-accent)"
        label="Inflación Mensual (IPC)"
        value={inflacion ? formatPercentUnsigned(inflacion.valor) : ""}
        dateLabel={inflacion ? formatMonthYear(inflacion.fecha) : undefined}
        href={getCotizacionHref("inflacion")}
        sparkline={
          inflacionHistory && inflacionHistory.length > 0
            ? {
                data: inflacionHistory,
                positive: isInflacionTrendPositive,
                label: "Inflacion Mensual (IPC)",
                formatType: "inflacion",
                dataKey: "valor",
              }
            : undefined
        }
      >
        {inflacion &&
          (inflacion.interanual !== undefined || inflacion.acumulada !== undefined) && (
            <p className="text-xs" style={{ color: "var(--text-muted)" }}>
              {inflacion.interanual !== undefined
                ? `Interanual ${formatPercentUnsigned(inflacion.interanual)}`
                : ""}
              {inflacion.interanual !== undefined && inflacion.acumulada !== undefined
                ? " · "
                : ""}
              {inflacion.acumulada !== undefined
                ? `Acum. ${formatPercentUnsigned(inflacion.acumulada)}`
                : ""}
            </p>
          )}
      </IndicatorCard>

      {/* Oro */}
      <IndicatorCard
        icon={<Coins size={20} />}
        iconBg="rgba(234, 179, 8, 0.1)"
        iconColor="rgb(234, 179, 8)"
        label="Oro"
        value={gold ? formatUSD(gold.price) : ""}
        href={getCotizacionHref("GC=F")}
        sparkline={
          goldHistory && goldHistory.length > 0
            ? {
                data: goldHistory,
                positive: isGoldTrendPositive,
                label: "Oro",
                formatType: "commodity",
                dataKey: "valor",
              }
            : undefined
        }
      >
        {gold && <CommodityChangeBadge changePercent={gold.changePercent} />}
      </IndicatorCard>

      {/* Petróleo Brent */}
      <IndicatorCard
        icon={<Droplet size={20} />}
        iconBg="rgba(148, 163, 184, 0.1)"
        iconColor="var(--text-primary)"
        label="Petróleo Brent"
        value={brent ? formatUSD(brent.price) : ""}
        href={getCotizacionHref("BZ=F")}
        sparkline={
          brentHistory && brentHistory.length > 0
            ? {
                data: brentHistory,
                positive: isBrentTrendPositive,
                label: "Petróleo Brent",
                formatType: "commodity",
                dataKey: "valor",
              }
            : undefined
        }
      >
        {brent && <CommodityChangeBadge changePercent={brent.changePercent} />}
      </IndicatorCard>

      {/* Reservas BCRA */}
      <IndicatorCard
        icon={<Landmark size={20} />}
        iconBg="rgba(59, 130, 246, 0.1)"
        iconColor="rgb(59, 130, 246)"
        label="Reservas BCRA"
        value={reservas ? `US$ ${formatPoints(reservas.valor)} M` : ""}
        dateLabel={reservas ? `Datos al ${formatDateOnly(reservas.fecha)}` : undefined}
        href={getCotizacionHref("reservas")}
        sparkline={
          reservasHistory.length > 0
            ? {
                data: reservasHistory,
                positive: isReservasTrendPositive,
                label: "Reservas BCRA",
                formatType: "commodity",
                dataKey: "valor",
              }
            : undefined
        }
      >
        {reservas?.variacion != null && <VariationBadge value={reservas.variacion} />}
      </IndicatorCard>

      {/* Gas Natural */}
      <IndicatorCard
        icon={<Flame size={20} />}
        iconBg="rgba(249, 115, 22, 0.1)"
        iconColor="rgb(249, 115, 22)"
        label="Gas Natural"
        value={gas ? formatUSD(gas.price) : ""}
        href={getCotizacionHref("NG=F")}
        sparkline={
          gasHistory && gasHistory.length > 0
            ? {
                data: gasHistory,
                positive: isGasTrendPositive,
                label: "Gas Natural",
                formatType: "commodity",
                dataKey: "valor",
              }
            : undefined
        }
      >
        {gas && <CommodityChangeBadge changePercent={gas.changePercent} />}
      </IndicatorCard>
    </div>
  );
}
