import Link from "next/link";
import type { Cotizacion, CotizacionData } from "@/lib/types";
import { COTIZACIONES } from "@/lib/constants/cotizaciones";
import { INDICATOR_DEFINITIONS } from "@/lib/constants/definitions";
import CotizacionChart, { type ChartSeries } from "./CotizacionChart";
import CotizacionHeader from "./CotizacionHeader";
import HistoryTable from "./HistoryTable";

function toChartSeries(cotizacion: Cotizacion, data: CotizacionData): ChartSeries {
  if (data.kind === "bandas") {
    return { kind: "bandas", points: data.history, mayorista: data.mayorista ?? undefined };
  }
  if (data.kind === "dollar") {
    return {
      kind: "line",
      format: "ars",
      trend: "up-is-good",
      points: data.history.map(({ fecha, venta }) => ({ fecha, value: venta })),
    };
  }
  return {
    kind: "line",
    format: data.format,
    trend: cotizacion.kind === "riesgo" ? "up-is-bad" : "neutral",
    monthly: cotizacion.kind === "inflacion",
    points: data.history.map(({ fecha, valor }) => ({ fecha, value: valor })),
  };
}

/** Body of a detail page: value, definition, chart, table and related pages. */
export default function CotizacionDetail({
  cotizacion,
  data,
}: {
  cotizacion: Cotizacion;
  data: CotizacionData | null;
}) {
  const related = COTIZACIONES.filter(
    (c) => c.grupo === cotizacion.grupo && c.path !== cotizacion.path
  );
  const definition = INDICATOR_DEFINITIONS[cotizacion.definicion];

  return (
    <article className="flex flex-col gap-6">
      <CotizacionHeader cotizacion={cotizacion} data={data} />

      {definition && (
        <p className="max-w-3xl text-sm leading-relaxed" style={{ color: "var(--text-secondary)" }}>
          {definition}
        </p>
      )}

      {data && data.history.length >= 2 && (
        <>
          <section
            aria-label="Gráfico histórico"
            className="rounded-xl border p-4 sm:p-5"
            style={{
              background: "var(--bg-card)",
              borderColor: "var(--border-primary)",
              boxShadow: "var(--shadow-card)",
            }}
          >
            <CotizacionChart label={cotizacion.nombre} series={toChartSeries(cotizacion, data)} />
          </section>
          <HistoryTable cotizacion={cotizacion} data={data} />
        </>
      )}

      <nav aria-label={`Más de ${cotizacion.grupo}`}>
        <h2 className="mb-3 text-base font-bold tracking-tight" style={{ color: "var(--text-primary)" }}>
          Más de {cotizacion.grupo}
        </h2>
        <ul className="flex flex-wrap gap-2">
          {related.map(({ path, nombre }) => (
            <li key={path}>
              <Link
                href={`/${path}`}
                prefetch={false}
                className="inline-block rounded-lg border px-3 py-2 text-sm font-medium transition-colors hover:text-[var(--color-accent)]"
                style={{ borderColor: "var(--border-primary)", background: "var(--bg-card)" }}
              >
                {nombre}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </article>
  );
}
