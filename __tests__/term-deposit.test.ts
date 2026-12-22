import { afterEach, mock, test } from "node:test";
import assert from "node:assert/strict";
import { fetchDepositRates } from "@/lib/api/deposits";
import type { PurchasingSeries } from "@/lib/types";
import { buildDepositIndex, compareReturns, depositInterest } from "@/lib/utils/term-deposit";

const close = (actual: number, expected: number) =>
  assert.ok(Math.abs(actual - expected) < 1e-6, `${actual} != ${expected}`);

test("depositInterest: interés simple sobre 365 días", () => {
  close(depositInterest(100000, 0.365), 3000);
  close(depositInterest(100000, 0.365, 60), 6000);
});

test("buildDepositIndex renueva capital e intereses con la tasa promedio del mes", () => {
  const index = buildDepositIndex([
    { fecha: "2024-01-02", valor: 0.3 },
    { fecha: "2024-01-03", valor: 0.5 },
    { fecha: "2024-02-01", valor: 0.365 },
    { fecha: "2024-03-01", valor: 0.2 },
  ]);
  const enero = 1 + (0.4 * 31) / 365;
  assert.equal(index["2024-01"], 1);
  close(index["2024-02"], enero);
  close(index["2024-03"], enero * (1 + (0.365 * 29) / 365)); // 2024 es bisiesto
});

const series = (key: PurchasingSeries["key"], start: number, end: number): PurchasingSeries => ({
  key,
  label: key,
  monthly: { "2024-01": start, "2024-12": end },
  latest: end,
  latestDate: "2024-12-31",
});

test("compareReturns ordena de mejor a peor y mide contra la inflación", () => {
  const rows = compareReturns(
    [series("ipc", 1, 2), series("blue", 1000, 1200), series("plazoFijo", 1, 2.5)],
    1000,
    "2024-01",
    "2024-12",
  );
  assert.deepEqual(rows.map((r) => r.key), ["plazoFijo", "ipc", "blue", "pesos"]);
  close(rows[0].value, 2500);
  close(rows[0].nominal, 150);
  close(rows[0].real, 25);
  close(rows[2].real, -40);
  close(rows[3].real, -50);
});

test("compareReturns omite series sin datos y exige el IPC", () => {
  const rows = compareReturns([series("ipc", 1, 2), { ...series("mep", 1, 1), monthly: {} }], 100, "2024-01", "2024-12");
  assert.deepEqual(rows.map((r) => r.key), ["ipc", "pesos"]);
  assert.deepEqual(compareReturns([series("blue", 1, 2)], 100, "2024-01", "2024-12"), []);
});

afterEach(() => mock.restoreAll());

const BCRA = "https://www.bcra.gob.ar/archivos/Imagenes/logosbancos/";

test("fetchDepositRates: nombres, logos permitidos y 0 como no disponible", async () => {
  mock.method(globalThis, "fetch", async () =>
    Response.json([
      { entidad: "BANCO DE LA NACION ARGENTINA", logo: `${BCRA.replace("https", "http")}00011.png`, tnaClientes: 0.2, tnaNoClientes: 0 },
      { entidad: "Banco Nuevo", logo: "https://otro.example/logo.png", tnaClientes: 0.25, tnaNoClientes: 0.24 },
      { entidad: "UALA", logo: "https://icons.com.ar/roto.svg", tnaClientes: 0.1, tnaNoClientes: 0.1 },
      { entidad: "Sin tasas", tnaClientes: 0, tnaNoClientes: null },
      { tnaClientes: 0.3 },
    ]),
  );
  assert.deepEqual(await fetchDepositRates(), [
    { entidad: "Banco Nuevo", logo: null, tnaClientes: 0.25, tnaNoClientes: 0.24 },
    { entidad: "Banco Nación", logo: `${BCRA}00011.png`, tnaClientes: 0.2, tnaNoClientes: null },
    { entidad: "Ualá", logo: "https://api.argentinadatos.com/static/logos/uala.png", tnaClientes: 0.1, tnaNoClientes: 0.1 },
  ]);
});
