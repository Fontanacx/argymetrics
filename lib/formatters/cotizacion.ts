import type { CotizacionData } from "../types";
import { formatARS } from "./currency";
import { formatValueAs } from "./value";

/** Main figure of a cotización: selling price, band limits or latest value. */
export function formatCotizacionValue(data: CotizacionData): string {
  if (data.kind === "dollar") return formatARS(data.venta);
  if (data.kind === "bandas") return `${formatARS(data.piso)} a ${formatARS(data.techo)}`;
  return formatValueAs(data.valor, data.format);
}
