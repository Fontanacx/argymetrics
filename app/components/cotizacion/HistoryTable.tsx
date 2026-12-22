import type { Cotizacion, CotizacionData } from "@/lib/types";
import { formatARS, formatPercent } from "@/lib/formatters/currency";
import { formatDateOnly, formatMonthYear } from "@/lib/formatters/date";
import { formatValueAs } from "@/lib/formatters/value";
import { withoutWeekends } from "@/lib/utils/history";

const MAX_ROWS = 30;

interface Row {
  fecha: string;
  cells: string[];
}

/** Daily change against the previous (older) entry of an ascending series. */
function changeCell(values: number[], i: number): string {
  const previous = values[i - 1];
  return previous ? formatPercent(((values[i] - previous) / previous) * 100) : "—";
}

function buildTable({ kind, id }: Cotizacion, data: CotizacionData): { columns: string[]; rows: Row[] } {
  if (data.kind === "bandas") {
    return {
      columns: ["Piso", "Techo", "Mayorista"],
      rows: data.history.map(({ fecha, piso, techo, oficial }) => ({
        fecha,
        cells: [formatARS(piso), formatARS(techo), oficial === undefined ? "—" : formatARS(oficial)],
      })),
    };
  }

  if (data.kind === "dollar") {
    // The cripto dollar also trades on weekends.
    const history = id === "cripto" ? data.history : withoutWeekends(data.history);
    const ventas = history.map((e) => e.venta);
    return {
      columns: ["Compra", "Venta", "Variación"],
      rows: history.map(({ fecha, compra, venta }, i) => ({
        fecha,
        cells: [formatARS(compra), formatARS(venta), changeCell(ventas, i)],
      })),
    };
  }

  const { history, format } = data;
  const valores = history.map((e) => e.valor);
  // A percentage change of the monthly inflation rate would be misleading.
  const showChange = kind !== "inflacion";
  return {
    columns: showChange ? ["Valor", "Variación"] : ["Inflación mensual"],
    rows: history.map(({ fecha, valor }, i) => ({
      fecha,
      cells: showChange
        ? [formatValueAs(valor, format), changeCell(valores, i)]
        : [formatValueAs(valor, format)],
    })),
  };
}

/** Latest entries of the series, newest first. */
export default function HistoryTable({ cotizacion, data }: { cotizacion: Cotizacion; data: CotizacionData }) {
  const { columns, rows } = buildTable(cotizacion, data);
  if (rows.length === 0) return null;

  const formatFecha = cotizacion.kind === "inflacion" ? formatMonthYear : formatDateOnly;
  const latest = rows.slice(-MAX_ROWS).reverse();

  return (
    <section>
      <h2 className="mb-3 text-base font-bold tracking-tight" style={{ color: "var(--text-primary)" }}>
        Histórico: últimos {latest.length} datos
      </h2>
      <div
        className="overflow-x-auto rounded-xl border"
        style={{ background: "var(--bg-card)", borderColor: "var(--border-primary)" }}
      >
        <table className="w-full text-xs tabular-nums sm:text-sm">
          <thead>
            <tr style={{ color: "var(--text-muted)" }}>
              <th scope="col" className="px-2.5 sm:px-4 py-3 text-left text-xs font-semibold">Fecha</th>
              {columns.map((column) => (
                <th key={column} scope="col" className="px-2.5 sm:px-4 py-3 text-right text-xs font-semibold">
                  {column}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {latest.map(({ fecha, cells }) => (
              <tr key={fecha} className="border-t" style={{ borderColor: "var(--border-subtle)" }}>
                <th scope="row" className="whitespace-nowrap px-2.5 sm:px-4 py-2 text-left font-medium" style={{ color: "var(--text-secondary)" }}>
                  {formatFecha(fecha)}
                </th>
                {cells.map((cell, i) => (
                  <td key={columns[i]} className="whitespace-nowrap px-2.5 sm:px-4 py-2 text-right" style={{ color: "var(--text-primary)" }}>
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
