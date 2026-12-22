import { describe, test } from "node:test";
import assert from "node:assert/strict";
import { computeLatamRates, type LatamSources } from "@/lib/utils/latam";
import type { RegionalQuote } from "@/lib/types";

const NOW = new Date("2026-12-21T21:00:00Z");
const HOY = "2026-12-21T20:00:00.000Z";
const VIEJA = "2026-12-10T20:00:00.000Z";

function quote(moneda: string, compra: number, venta: number, fechaActualizacion = HOY): RegionalQuote {
  return { moneda, nombre: moneda, compra, venta, fechaActualizacion };
}

function sources(overrides: Partial<LatamSources> = {}): LatamSources {
  return {
    ccl: { compra: 1757.6, venta: 1762.4 },
    mx: [quote("USD", 19.95, 19.96)],
    co: [quote("USD", 3535, 3538), quote("PEN", 1021, 1023), quote("ARS", 2.172, 2.174)],
    cl: [quote("USD", 1004, 1005), quote("ARS", 0.6, 0.64)],
    er: { rates: { MXN: 20, COP: 3500, UYU: 41.6, PEN: 3.4, CLP: 1010, PYG: 6240 }, fecha: HOY },
    ...overrides,
  };
}

function rate(moneda: string, input = sources()) {
  const found = computeLatamRates(input, NOW).find((r) => r.moneda === moneda);
  assert.ok(found, `falta ${moneda}`);
  return found;
}

describe("computeLatamRates", () => {
  test("la compra nunca supera a la venta", () => {
    const rates = computeLatamRates(sources(), NOW);
    assert.equal(rates.length, 6);
    for (const r of rates) assert.ok(r.compra <= r.venta, `${r.moneda}: ${r.compra} > ${r.venta}`);
  });

  test("todas las monedas se cruzan por el CCL", () => {
    assert.equal(rate("CLP").compra, 1757.6 / 1005);
    assert.equal(rate("CLP").venta, 1762.4 / 1004);
    assert.equal(rate("COP").compra, 1757.6 / 3538);
    assert.equal(rate("UYU").venta, 1762.4 / 41.6);
    // PEN: se obtiene el dólar en soles a partir de USD y PEN en COP.
    assert.ok(Math.abs(rate("PEN").compra - 1757.6 / (3538 / 1021)) < 1e-9);
  });

  test("una cotización regional vieja se reemplaza por ER-API", () => {
    const r = rate("COP", sources({ co: [quote("USD", 3000, 3001, VIEJA)] }));
    assert.equal(r.compra, 1757.6 / 3500);
    assert.equal(r.fechaActualizacion, HOY);
  });

  test("si falta una fuente solo se afectan sus monedas", () => {
    const sinEr = computeLatamRates(sources({ er: null, cl: [] }), NOW).map((r) => r.moneda);
    assert.deepEqual(sinEr, ["MXN", "COP", "PEN"]);
  });

  test("sin CCL válido no hay cruces", () => {
    assert.deepEqual(computeLatamRates(sources({ ccl: { compra: 0, venta: 0 } }), NOW), []);
  });
});
