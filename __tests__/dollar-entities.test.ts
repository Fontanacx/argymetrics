import { afterEach, mock, test } from "node:test";
import assert from "node:assert/strict";
import { fetchDollarEntities } from "@/lib/api/dollar-entities";
import { parseEntityLogo } from "@/lib/utils/entity-logo";

const entity = (slug: string, usdType: string, ask: number, extra: Record<string, unknown> = {}) => ({
  slug,
  prettyName: slug,
  usdType,
  ask,
  bid: ask - 40,
  is24x7: false,
  hours: { open: "10:00", close: "17:00" },
  conditions: null,
  logoUrl: "https://api.argentinadatos.com/static/logos/x.png",
  lastSeenAt: "2026-12-21T20:00:00.000Z",
  stale: false,
  ...extra,
});

afterEach(() => mock.restoreAll());

test("separa oficial y MEP, ordena por precio y descarta lo desactualizado", async () => {
  mock.method(globalThis, "fetch", async () =>
    Response.json([
      entity("caro", "Oficial", 1660),
      entity("barato", "Oficial", 1640, { is24x7: true, conditions: "Solo para clientes Ultra" }),
      entity("viejo", "Oficial", 1500, { stale: true }),
      entity("sin-precio", "Oficial", 0),
      entity("uala-mep", "MEP", 1679, { bid: null }),
      entity("cripto", "Cripto", 1700),
      null,
    ]),
  );
  const { oficial, mep } = await fetchDollarEntities();
  assert.deepEqual(oficial.map((q) => q.id), ["barato", "caro"]);
  assert.equal(oficial[0].nota, "Las 24 h · Solo para clientes Ultra");
  assert.equal(oficial[1].nota, "De 10 a 17 h");
  assert.deepEqual([oficial[1].precioCompra, oficial[1].precioVenta, oficial[1].comisionCompra], [1660, 1620, null]);
  assert.deepEqual(mep.map((q) => [q.nombre, q.precioVenta]), [["Ualá", null]]);
});

test("ante una falla devuelve listas vacías", async () => {
  mock.method(console, "error", () => {});
  mock.method(globalThis, "fetch", async () => Response.json({ error: "Not found" }, { status: 404 }));
  assert.deepEqual(await fetchDollarEntities(), { oficial: [], mep: [] });
});

test("parseEntityLogo solo acepta orígenes conocidos y fuerza https", () => {
  assert.equal(
    parseEntityLogo("http://www.bcra.gob.ar/archivos/Imagenes/logosbancos/00011.png"),
    "https://www.bcra.gob.ar/archivos/Imagenes/logosbancos/00011.png",
  );
  for (const url of [null, "", "no-es-url", "https://otro.example/static/logos/x.png", "https://api.argentinadatos.com/v1/x"]) {
    assert.equal(parseEntityLogo(url), null, String(url));
  }
});
