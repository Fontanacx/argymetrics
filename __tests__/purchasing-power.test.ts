import { test } from "node:test";
import assert from "node:assert/strict";
import type { PurchasingSeries } from "@/lib/types";
import { TODAY, buildPriceIndex, convertAmount, monthlyAverages } from "@/lib/utils/purchasing-power";

// IPC nacional de 2024: el INDEC informó 117,8% acumulado en el año.
const IPC_2024 = [20.6, 13.2, 11.0, 8.8, 4.2, 4.6, 4.0, 4.2, 3.5, 2.7, 2.4, 2.7];
const inflacion = [
  { fecha: "2023-12-31", valor: 25.5 },
  ...IPC_2024.map((valor, i) => ({ fecha: `2024-${String(i + 1).padStart(2, "0")}-28`, valor })),
];
const monthly = buildPriceIndex(inflacion);
const ipc: PurchasingSeries = { key: "ipc", label: "inflación", monthly, latest: monthly["2024-12"], latestDate: "2024-12-28" };

test("el índice reproduce la inflación anual oficial de 2024", () => {
  const value = convertAmount(ipc, 100, "2023-12", "2024-12");
  assert.ok(value !== null && Math.abs(value - 217.8) < 0.2, String(value));
});

test("convertAmount: ida y vuelta, mismo mes, hoy y meses sin datos", () => {
  const forward = convertAmount(ipc, 1000, "2024-01", "2024-06") ?? 0;
  assert.ok(forward > 1000);
  assert.ok(Math.abs((convertAmount(ipc, forward, "2024-06", "2024-01") ?? 0) - 1000) < 1e-6);
  assert.equal(convertAmount(ipc, 1000, "2024-05", "2024-05"), 1000);
  assert.equal(convertAmount(ipc, 1000, "2024-01", TODAY), convertAmount(ipc, 1000, "2024-01", "2024-12"));
  assert.equal(convertAmount(ipc, 1000, "2016-01", TODAY), null);
  assert.equal(convertAmount(ipc, 1000, "2024-01", "2030-01"), null);
});

test("monthlyAverages promedia por mes e ignora valores inválidos", () => {
  const averages = monthlyAverages([
    { fecha: "2024-01-02", venta: 1000 },
    { fecha: "2024-01-03", venta: 1100 },
    { fecha: "2024-01-04", venta: 0 },
    { fecha: "2024-02-01", venta: 1200 },
  ]);
  assert.deepEqual(averages, { "2024-01": 1050, "2024-02": 1200 });
});
