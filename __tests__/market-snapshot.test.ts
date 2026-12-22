import { afterEach, mock, test } from "node:test";
import assert from "node:assert/strict";
import { fetchMarketSnapshot } from "@/lib/api/market-snapshot";
import { buildBriefingInput } from "@/lib/utils/briefing-input";
import { shiftISODate } from "@/lib/utils/time-travel";

const FECHA = "2024-06-10";
/** 21 días alrededor de la fecha: los posteriores no deben filtrarse. */
const DIAS = Array.from({ length: 21 }, (_, i) => shiftISODate(FECHA, i - 10));

// Respuestas simuladas: el valor de cada día es base + índice (el día pedido es base + 10).
function respond(url: string): unknown {
  const casa = /cotizaciones\/dolares\/(\w+)/.exec(url)?.[1];
  if (casa) {
    const base = { oficial: 900, tarjeta: 1440, blue: 1250 }[casa] ?? 1300;
    return DIAS.map((fecha, i) => ({ casa, fecha, compra: base + i - 5, venta: base + i }));
  }
  if (url.includes("riesgo-pais")) return DIAS.map((fecha, i) => ({ fecha, valor: 1400 + i }));
  if (url.includes("inflacion")) return [{ fecha: "2024-04-30", valor: 8.8 }, { fecha: "2024-05-31", valor: 4.2 }];
  if (url.includes("estadisticascambiarias")) {
    const code = url.includes("/EUR") ? "EUR" : "BRL";
    const hasta = /fechahasta=([\d-]+)/.exec(url)?.[1] ?? "";
    return {
      status: 200,
      results: DIAS.filter((d) => d <= hasta).map((fecha) => ({
        fecha,
        detalle: [{ codigoMoneda: code, tipoCotizacion: 1000, tipoPase: 1.1 }],
      })),
    };
  }
  if (url.includes("finance/chart")) {
    return {
      chart: {
        result: [{
          meta: { regularMarketPrice: 99999, regularMarketChangePercent: 50 },
          timestamp: DIAS.map((d) => Date.parse(`${d}T15:00:00Z`) / 1000),
          indicators: { quote: [{ close: DIAS.map((_, i) => 100 + i) }] },
        }],
      },
    };
  }
  throw new Error(`URL inesperada: ${url}`);
}

afterEach(() => mock.restoreAll());

test("una fecha pasada usa solo datos de ese día en todas las pestañas", async () => {
  mock.method(globalThis, "fetch", async (url: string) => Response.json(respond(url)));
  mock.method(console, "error", () => {}); // INDEC sin token: cae a ArgentinaDatos

  const s = await fetchMarketSnapshot(FECHA);

  const venta = (casa: string) => s.dollars.find((d) => d.rate.casa === casa)?.rate.venta;
  assert.equal(venta("blue"), 1260);
  assert.equal(venta("oficial"), 910);
  assert.equal(venta("euroblue"), 1386); // 1,1 × 1260
  assert.equal(venta("eurotarjeta"), 1593.41); // 1000 × 1450 / 910: el recargo de esa fecha
  assert.equal(s.dollars.length, 13);

  assert.equal(s.riesgoPais?.valor, 1410);
  assert.equal(s.cryptos.btc?.valor, 110);
  assert.equal(s.commodities[0].price, 110);
  assert.equal(s.stocks[0].price, 110);
  assert.equal(s.inflacion?.valor, 8.8); // el de mayo se publicó el 13/6
  assert.deepEqual(s.walletDollars, []);

  const series = [...Object.values(s.histories), ...s.dollars.map((d) => d.history), ...s.stocks.map((x) => x.history)];
  for (const serie of series) for (const { fecha } of serie) assert.ok(fecha <= FECHA, fecha);

  const input = buildBriefingInput(s, FECHA);
  assert.equal(input.date, "lunes, 10 de junio de 2024");
  assert.equal(input.blue.value, 1260);
  assert.equal(input.btc.value, 110);
  assert.equal(input.stocksEnVerde, 11);
  assert.ok(Math.abs((input.brechaBlueYesterday ?? 0) - ((1259 - 909) / 909) * 100) < 1e-9);
});
