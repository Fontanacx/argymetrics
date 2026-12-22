import { ArrowLeft, Clock } from "lucide-react";
import Link from "next/link";
import type { Cotizacion, CotizacionData } from "@/lib/types";
import { formatARS, formatPercent } from "@/lib/formatters/currency";
import { formatDateTime, formatMonthYear } from "@/lib/formatters/date";
import { formatValueAs } from "@/lib/formatters/value";
import { getCotizacionTitle } from "@/lib/constants/cotizaciones";
import { isStale } from "@/lib/utils/history";
import { VariationBadge } from "@/app/components/ui";
import FavoriteButton from "@/app/components/favorites/FavoriteButton";

function Value({ label, children }: { label: string; children: string }) {
  return (
    <div>
      <dt className="text-xs font-medium" style={{ color: "var(--text-muted)" }}>
        {label}
      </dt>
      <dd
        className="text-2xl font-extrabold tabular-nums tracking-tight sm:text-3xl"
        style={{ color: "var(--text-primary)" }}
      >
        {children}
      </dd>
    </div>
  );
}

function CurrentValues({ data }: { data: CotizacionData }) {
  if (data.kind === "value") {
    return <Value label="Último valor">{formatValueAs(data.valor, data.format)}</Value>;
  }
  if (data.kind === "bandas") {
    return (
      <>
        <Value label="Piso">{formatARS(data.piso)}</Value>
        <Value label="Techo">{formatARS(data.techo)}</Value>
        {data.mayorista !== null && <Value label="Dólar mayorista">{formatARS(data.mayorista)}</Value>}
      </>
    );
  }
  return (
    <>
      {data.compra > 0 && <Value label="Compra">{formatARS(data.compra)}</Value>}
      <Value label="Venta">{formatARS(data.venta)}</Value>
    </>
  );
}

/** Title, current value, daily variation and date of a detail page. */
export default function CotizacionHeader({
  cotizacion,
  data,
}: {
  cotizacion: Cotizacion;
  data: CotizacionData | null;
}) {
  const variacion = data && data.kind !== "bandas" ? data.variacion : null;

  const stale = data !== null && cotizacion.kind !== "inflacion" && isStale(data.fecha, new Date());

  return (
    <header className="flex flex-col gap-4">
      <Link href="/" className="comparison-page-backlink" style={{ marginTop: 0 }}>
        <ArrowLeft aria-hidden="true" size={16} />
        Volver al dashboard
      </Link>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <h1
          className="text-3xl font-extrabold tracking-tight sm:text-4xl"
          style={{ color: "var(--text-primary)" }}
        >
          {getCotizacionTitle(cotizacion)}
        </h1>
        <FavoriteButton path={cotizacion.path} nombre={cotizacion.nombre} showLabel />
      </div>

      {data ? (
        <>
          <div className="flex flex-wrap items-end gap-x-8 gap-y-3">
            <dl className="flex flex-wrap gap-x-8 gap-y-3">
              <CurrentValues data={data} />
            </dl>
            {variacion !== null && (
              <div className="flex items-center gap-2 pb-1.5 text-xs" style={{ color: "var(--text-muted)" }}>
                <VariationBadge value={variacion} inverseSemantic={cotizacion.kind === "riesgo"} />
                <span>vs. cierre anterior</span>
              </div>
            )}
          </div>

          <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs" style={{ color: "var(--text-muted)" }}>
            <span className="inline-flex items-center gap-1.5">
              <Clock aria-hidden="true" size={12} />
              {cotizacion.kind === "inflacion"
                ? `Dato de ${formatMonthYear(data.fecha)}`
                : `Actualizado: ${formatDateTime(data.fecha)}`}
            </span>
            {data.kind === "dollar" && data.brechaOficial !== null && (
              <span>Brecha con el oficial: {formatPercent(data.brechaOficial)}</span>
            )}
            {data.kind === "bandas" && data.fuente === "proyeccion" && (
              <span>Valores estimados: el BCRA no está respondiendo</span>
            )}
          </p>

          {stale && (
            <p
              className="rounded-lg border px-4 py-3 text-sm"
              style={{ borderColor: "var(--color-warning)", color: "var(--text-secondary)" }}
            >
              La fuente dejó de actualizar este dato: el valor corresponde al{" "}
              {formatDateTime(data.fecha)} y no refleja la situación actual.
            </p>
          )}
        </>
      ) : (
        <p className="text-sm" style={{ color: "var(--text-muted)" }}>
          No pudimos obtener este dato. Probá de nuevo en unos minutos.
        </p>
      )}
    </header>
  );
}
