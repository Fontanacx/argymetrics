import type { Cotizacion, CotizacionData } from "@/lib/types";
import { getCotizacionTitle } from "@/lib/constants/cotizaciones";
import { formatARS, formatPercent } from "@/lib/formatters/currency";
import { formatDateTime, formatMonthYear } from "@/lib/formatters/date";
import { formatValueAs } from "@/lib/formatters/value";
import { downsample, lastDays } from "@/lib/utils/history";
import { buildSparklinePath } from "@/lib/utils/sparkline-path";

const CHART = { width: 1072, height: 170 };
const GREEN = "#69db7c";
const RED = "#ff8787";

/** Main figure, its caption and the series to draw. */
function summarize(data: CotizacionData, monthly: boolean) {
  if (data.kind === "dollar") {
    return {
      value: formatARS(data.venta),
      caption: data.compra > 0 ? `Venta · Compra ${formatARS(data.compra)}` : "Venta",
      values: lastDays(data.history, 91).map((e) => e.venta),
    };
  }
  if (data.kind === "bandas") {
    return {
      value: `${formatARS(data.piso)} a ${formatARS(data.techo)}`,
      caption: data.mayorista === null ? "Piso y techo" : `Piso y techo · Mayorista ${formatARS(data.mayorista)}`,
      values: lastDays(data.history, 91).flatMap((e) => (e.oficial === undefined ? [] : [e.oficial])),
    };
  }
  const value =
    data.format === "krw" ? formatValueAs(data.valor, "krw").replace("₩", "KRW") : formatValueAs(data.valor, data.format);
  return {
    value,
    caption: "Último valor",
    values: (monthly ? data.history.slice(-24) : lastDays(data.history, 91)).map((e) => e.valor),
  };
}

/**
 * 1200×630 card shown when a detail page is shared. Rendered by Satori: only
 * flexbox and inline styles, and the bundled font has a single weight.
 */
export default function ShareImage({
  cotizacion,
  data,
  logo,
}: {
  cotizacion: Cotizacion;
  data: CotizacionData;
  logo: string;
}) {
  const monthly = cotizacion.kind === "inflacion";
  const { value, caption, values } = summarize(data, monthly);
  const path = buildSparklinePath(downsample(values, 120), CHART.width, CHART.height);
  const variacion = data.kind === "bandas" ? null : data.variacion;
  const rises = variacion !== null && variacion > 0;
  // A higher country risk is bad news.
  const good = cotizacion.kind === "riesgo" ? !rises : rises;

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        width: "100%",
        height: "100%",
        padding: "52px 64px",
        color: "#ffffff",
        backgroundImage: "linear-gradient(118deg, #061f58 0%, #092e68 52%, #087fc5 100%)",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", fontSize: 32 }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: 60,
              height: 60,
              marginRight: 18,
              borderRadius: 14,
              background: "#ffffff",
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element -- Satori renders plain <img> only */}
            <img src={logo} width={46} height={46} alt="" />
          </div>
          ArgyMetrics
        </div>
        <div style={{ display: "flex", fontSize: 26, color: "#c5e6ff" }}>
          {monthly ? formatMonthYear(data.fecha) : formatDateTime(data.fecha)}
        </div>
      </div>

      <div style={{ display: "flex", marginTop: 38, fontSize: 46, color: "#e5f7ff" }}>
        {getCotizacionTitle(cotizacion)}
      </div>

      <div style={{ display: "flex", alignItems: "center", marginTop: 4 }}>
        <div style={{ display: "flex", fontSize: value.length > 16 ? 80 : 108, letterSpacing: -3 }}>{value}</div>
        {variacion !== null && variacion !== 0 && (
          <div
            style={{
              display: "flex",
              marginLeft: 32,
              padding: "8px 22px",
              borderRadius: 14,
              fontSize: 40,
              color: good ? GREEN : RED,
              background: "rgba(3, 14, 41, 0.55)",
            }}
          >
            {formatPercent(variacion)}
          </div>
        )}
      </div>

      <div style={{ display: "flex", fontSize: 28, color: "#c5e6ff" }}>{caption}</div>

      {path && (
        <div style={{ display: "flex", marginTop: "auto" }}>
          <svg width={CHART.width} height={CHART.height} viewBox={`0 -4 ${CHART.width} ${CHART.height + 8}`}>
            <path
              d={`${path} L${CHART.width},${CHART.height + 4} L0,${CHART.height + 4} Z`}
              fill="rgba(142, 225, 255, 0.16)"
            />
            <path d={path} fill="none" stroke="#8ee1ff" strokeWidth={5} strokeLinejoin="round" strokeLinecap="round" />
          </svg>
        </div>
      )}
    </div>
  );
}
