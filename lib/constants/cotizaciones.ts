import type { Cotizacion, DollarCasa } from "../types";
import {
  INDEX_NAMES,
  INTERNATIONAL_STOCK_NAMES,
  INTERNATIONAL_STOCK_TICKERS,
  MERVAL_SYMBOL,
  STOCK_DISPLAY_SYMBOLS,
  STOCK_NAMES,
  STOCK_TICKERS,
} from "./display";

/**
 * Registro de las páginas de detalle. Agregar una entrada acá genera su página,
 * la suma al sitemap y enlaza su tarjeta de la home.
 *
 * `id` es el identificador de la fuente (casa, símbolo de Yahoo o serie) y
 * `definicion`, la clave en `INDICATOR_DEFINITIONS`.
 */

function dollar(path: string, id: DollarCasa, nombre: string, grupo: string): Cotizacion {
  return { path, kind: "dollar", id, nombre, grupo, definicion: id };
}

function stock(symbol: string, name: string, grupo: string): Cotizacion {
  const ticker = STOCK_DISPLAY_SYMBOLS[symbol] ?? symbol.replace(/\.[A-Z]+$/, "");
  return {
    path: `acciones/${ticker.toLowerCase()}`,
    kind: "stock",
    id: symbol,
    // "Samsung Electronics (SAMSUNG)" sería redundante.
    nombre: ticker === "SAMSUNG" || ticker === name ? name : `${name} (${ticker})`,
    grupo,
    definicion: symbol.toLowerCase(),
  };
}

function index(path: string, symbol: string): Cotizacion {
  return {
    path: `indices/${path}`,
    kind: "index",
    id: symbol,
    nombre: INDEX_NAMES[symbol],
    grupo: "Índices",
    definicion: symbol.toLowerCase(),
  };
}

export const COTIZACIONES: Cotizacion[] = [
  dollar("dolar/oficial", "oficial", "Dólar Oficial", "Dólar"),
  dollar("dolar/blue", "blue", "Dólar Blue", "Dólar"),
  dollar("dolar/mep", "bolsa", "Dólar MEP", "Dólar"),
  dollar("dolar/ccl", "contadoconliqui", "Dólar CCL", "Dólar"),
  dollar("dolar/cripto", "cripto", "Dólar Cripto", "Dólar"),
  dollar("dolar/tarjeta", "tarjeta", "Dólar Tarjeta", "Dólar"),
  dollar("dolar/mayorista", "mayorista", "Dólar Mayorista", "Dólar"),

  dollar("euro/oficial", "euro", "Euro Oficial", "Euro"),
  dollar("euro/blue", "euroblue", "Euro Blue", "Euro"),
  dollar("euro/tarjeta", "eurotarjeta", "Euro Tarjeta", "Euro"),
  dollar("real/oficial", "real", "Real Oficial", "Real"),
  dollar("real/blue", "realblue", "Real Blue", "Real"),
  dollar("real/tarjeta", "realtarjeta", "Real Tarjeta", "Real"),

  { path: "riesgo-pais", kind: "riesgo", id: "riesgo-pais", nombre: "Riesgo País", grupo: "Indicadores", definicion: "riesgoPais" },
  { path: "inflacion", kind: "inflacion", id: "inflacion", nombre: "Inflación mensual en Argentina", grupo: "Indicadores", definicion: "inflacion" },
  { path: "reservas-bcra", kind: "reservas", id: "reservas", nombre: "Reservas del BCRA", grupo: "Indicadores", definicion: "reservas" },
  { path: "bandas-cambiarias", kind: "bandas", id: "bandas", nombre: "Bandas cambiarias", grupo: "Indicadores", definicion: "bandas" },

  { path: "commodities/oro", kind: "commodity", id: "GC=F", nombre: "Oro", grupo: "Commodities", definicion: "oro" },
  { path: "commodities/petroleo-brent", kind: "commodity", id: "BZ=F", nombre: "Petróleo Brent", grupo: "Commodities", definicion: "petroleo" },
  { path: "commodities/gas-natural", kind: "commodity", id: "NG=F", nombre: "Gas Natural", grupo: "Commodities", definicion: "gas" },

  { path: "cripto/bitcoin", kind: "crypto", id: "BTC-USD", nombre: "Bitcoin (BTC)", grupo: "Criptomonedas", definicion: "btc" },
  { path: "cripto/ethereum", kind: "crypto", id: "ETH-USD", nombre: "Ethereum (ETH)", grupo: "Criptomonedas", definicion: "eth" },

  ...STOCK_TICKERS.map((symbol) => stock(symbol, STOCK_NAMES[symbol], "Acciones argentinas")),
  ...INTERNATIONAL_STOCK_TICKERS.map((symbol) =>
    stock(symbol, INTERNATIONAL_STOCK_NAMES[symbol], "Acciones internacionales")
  ),

  index("merval", MERVAL_SYMBOL),
  index("sp-500", "^GSPC"),
  index("nasdaq", "^IXIC"),
  index("dow-jones", "^DJI"),
];

const BY_PATH = new Map(COTIZACIONES.map((c) => [c.path, c]));
const HREF_BY_ID = new Map(COTIZACIONES.map((c) => [c.id, `/${c.path}`]));

export function getCotizacionByPath(path: string): Cotizacion | undefined {
  return BY_PATH.get(path);
}

/** Título de la página. La inflación es un dato mensual: no lleva "hoy". */
export function getCotizacionTitle({ kind, nombre }: Cotizacion): string {
  return kind === "inflacion" ? nombre : `${nombre} hoy`;
}

/** URL de la página de una casa, símbolo o serie; `undefined` si no tiene. */
export function getCotizacionHref(id: string): string | undefined {
  return HREF_BY_ID.get(id);
}
