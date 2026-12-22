import { describe, test } from "node:test";
import assert from "node:assert/strict";
import {
  computeBrechaAsOf,
  findValueAsOf,
  inflacionPublishedBy,
  parseTimeTravelDate,
  shiftISODate,
  sliceUntil,
} from "@/lib/utils/time-travel";

const HOY = "2026-12-21";

describe("parseTimeTravelDate", () => {
  test("acepta un día pasado dentro del rango", () => {
    assert.equal(parseTimeTravelDate("2026-10-15", HOY), "2026-10-15");
    assert.equal(parseTimeTravelDate("2023-02-07", HOY), "2023-02-07");
  });

  test("rechaza valores inválidos, repetidos, futuros, viejos y el día de hoy", () => {
    const invalidas = [undefined, "", "foo", "2026-02-30", "2026-13-01", "2023-02-06", HOY, "2030-01-01"];
    for (const value of invalidas) assert.equal(parseTimeTravelDate(value, HOY), null, String(value));
    assert.equal(parseTimeTravelDate(["2026-10-15", "2026-10-16"], HOY), null);
  });
});

test("shiftISODate cruza meses y años", () => {
  assert.equal(shiftISODate("2026-03-01", -1), "2026-02-28");
  assert.equal(shiftISODate("2026-12-31", 1), "2027-01-01");
});

describe("findValueAsOf", () => {
  const serie = [
    { fecha: "2026-12-17", valor: 100 },
    { fecha: "2026-12-18", valor: 110 },
  ];
  const valor = (e: { valor: number }) => e.valor;

  test("usa la última entrada en la fecha o antes", () => {
    const r = findValueAsOf(serie, "2026-12-20", valor);
    assert.equal(r?.value, 110);
    assert.ok(Math.abs((r?.variation ?? 0) - 10) < 1e-9);
  });

  test("la primera entrada no tiene variación y antes de la serie es null", () => {
    assert.deepEqual(findValueAsOf(serie, "2026-12-17", valor), { value: 100, variation: null });
    assert.equal(findValueAsOf(serie, "2026-12-16", valor), null);
  });
});

describe("computeBrechaAsOf", () => {
  const oficial = [19, 20, 21].map((d) => ({ fecha: `2026-12-${d}`, venta: 1000 }));
  const blue = [
    { fecha: "2026-12-19", venta: 1100 },
    { fecha: "2026-12-20", venta: 1200 },
    { fecha: "2026-12-21", venta: 1300 },
  ];

  test("da la misma brecha de ayer esté o no el dato de hoy", () => {
    assert.equal(computeBrechaAsOf(blue, oficial, "2026-12-20"), 20);
    assert.equal(computeBrechaAsOf(blue.slice(0, 2), oficial.slice(0, 2), "2026-12-20"), 20);
  });

  test("sin datos devuelve null", () => {
    assert.equal(computeBrechaAsOf([], oficial, HOY), null);
  });
});

test("sliceUntil corta por fecha y conserva las últimas entradas", () => {
  const serie = ["2026-12-17", "2026-12-18", "2026-12-19", "2026-12-20"].map((fecha) => ({ fecha }));
  assert.deepEqual(sliceUntil(serie, "2026-12-19", 2).map((e) => e.fecha), ["2026-12-18", "2026-12-19"]);
  assert.deepEqual(sliceUntil(serie, "2026-01-01", 2), []);
});

test("inflacionPublishedBy no muestra un IPC antes de su publicación", () => {
  // ArgentinaDatos fecha a fin de mes; el INDEC, al primer día.
  for (const dia of ["01", "28"]) {
    const ipc = ["2024-03", "2024-04", "2024-05", "2024-12"].map((m) => ({ fecha: `${m}-${dia}`, valor: 1 }));
    const ultimo = (date: string) => inflacionPublishedBy(ipc, date).at(-1)?.fecha.slice(0, 7);
    assert.equal(ultimo("2024-06-10"), "2024-04");
    assert.equal(ultimo("2024-06-15"), "2024-05");
    assert.equal(ultimo("2025-01-14"), "2024-05");
    assert.equal(ultimo("2025-01-15"), "2024-12");
    assert.equal(ultimo("2024-01-01"), undefined);
  }
});
