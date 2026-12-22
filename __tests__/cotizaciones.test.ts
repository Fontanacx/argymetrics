import { describe, test } from "node:test";
import assert from "node:assert/strict";
import { DISPLAYED_CASAS, getStockCurrency } from "@/lib/constants";
import { COTIZACIONES, getCotizacionByPath, getCotizacionHref } from "@/lib/constants/cotizaciones";
import { INDICATOR_DEFINITIONS } from "@/lib/constants/definitions";
import { formatAxisAs, formatValueAs } from "@/lib/formatters/value";
import { downsample, isStale, lastDays, withLatest, withoutWeekends } from "@/lib/utils/history";

describe("registro de cotizaciones", () => {
  test("rutas e ids únicos, en formato de URL", () => {
    assert.equal(new Set(COTIZACIONES.map((c) => c.path)).size, COTIZACIONES.length);
    assert.equal(new Set(COTIZACIONES.map((c) => c.id)).size, COTIZACIONES.length);
    for (const { path } of COTIZACIONES) assert.match(path, /^[a-z0-9-]+(\/[a-z0-9-]+)?$/);
  });

  test("todas tienen nombre, definición y al menos otra página en su grupo", () => {
    for (const c of COTIZACIONES) {
      assert.ok(c.nombre, c.path);
      assert.ok(INDICATOR_DEFINITIONS[c.definicion], `falta la definición de ${c.path}`);
      assert.ok(COTIZACIONES.some((o) => o.grupo === c.grupo && o.path !== c.path), c.path);
    }
  });

  test("cada divisa de la home tiene página; las billeteras no", () => {
    for (const casa of DISPLAYED_CASAS) assert.ok(getCotizacionHref(casa), casa);
    assert.equal(getCotizacionHref("belo"), undefined);
    assert.equal(getCotizacionByPath("dolar/mep")?.id, "bolsa");
    assert.equal(getCotizacionByPath("dolar/inexistente"), undefined);
  });
});

test("cada acción usa la moneda en la que cotiza", () => {
  assert.equal(formatValueAs(180300, getStockCurrency("005930.KS")), "₩ 180.300");
  assert.equal(formatValueAs(250.5, getStockCurrency("AAPL")), "US$ 250,50");
  assert.equal(formatValueAs(6575, getStockCurrency("YPFD.BA")), "$ 6.575,00");
});

test("formatos de valores y ejes", () => {
  assert.equal(formatValueAs(51577, "usdMillions"), "US$ 51.577 M");
  assert.equal(formatValueAs(785, "points"), "785 pts");
  assert.equal(formatValueAs(1.5, "percent"), "1,5%");
  assert.equal(formatAxisAs(1700, "ars"), "$1.700");
  assert.equal(formatAxisAs(1.5, "percent"), "1,5%");
});

describe("series históricas", () => {
  const serie = [
    { fecha: "2026-12-17", v: 1 },
    { fecha: "2026-12-18", v: 2 },
  ];

  test("withLatest agrega, reemplaza o ignora según la fecha", () => {
    assert.deepEqual(withLatest(serie, { fecha: "2026-12-21", v: 3 }).map((e) => e.v), [1, 2, 3]);
    assert.deepEqual(withLatest(serie, { fecha: "2026-12-18", v: 9 }).map((e) => e.v), [1, 9]);
    assert.deepEqual(withLatest(serie, { fecha: "2026-12-10", v: 9 }), serie);
    assert.deepEqual(withLatest(serie, null), serie);
    assert.deepEqual(withLatest([], serie[0]), [serie[0]]);
  });

  test("downsample conserva los extremos", () => {
    const puntos = Array.from({ length: 250 }, (_, i) => i);
    const reducido = downsample(puntos, 52);
    assert.equal(reducido.length, 52);
    assert.equal(reducido[0], 0);
    assert.equal(reducido.at(-1), 249);
    assert.deepEqual(downsample([1, 2], 52), [1, 2]);
  });

  test("lastDays cuenta días calendario desde el último dato", () => {
    const dias = ["2026-11-01", "2026-12-11", "2026-12-18"].map((fecha) => ({ fecha }));
    assert.equal(lastDays(dias, 7).length, 2);
    assert.deepEqual(lastDays([], 7), []);
  });

  test("withoutWeekends descarta sábado y domingo", () => {
    const dias = ["2026-12-18", "2026-12-19", "2026-12-20", "2026-12-21"].map((fecha) => ({ fecha }));
    assert.deepEqual(withoutWeekends(dias).map((e) => e.fecha), ["2026-12-18", "2026-12-21"]);
  });
});

test("isStale tolera feriados largos y detecta fuentes discontinuadas", () => {
  const now = new Date("2026-12-21T21:00:00Z");
  assert.equal(isStale("2026-12-17", now), false);
  assert.equal(isStale("2026-12-21T20:00:00.000Z", now), false);
  assert.equal(isStale("2026-10-16T20:24:03.000Z", now), true);
});
