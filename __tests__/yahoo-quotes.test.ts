import { afterEach, describe, mock, test } from "node:test";
import assert from "node:assert/strict";
import { fetchCommodities } from "@/lib/api/commodities";
import { fetchCryptos } from "@/lib/api/crypto";

// Respuestas grabadas: ningún test sale a la red.
function mockYahoo(meta: Record<string, number>, close: (number | null)[]) {
  mock.method(globalThis, "fetch", async () =>
    Response.json({
      chart: { result: [{ meta, timestamp: close.map((_, i) => 1797552000 + i * 86400), indicators: { quote: [{ close }] } }] },
    }),
  );
}

afterEach(() => mock.restoreAll());

describe("variación diaria de Yahoo", () => {
  test("usa la variación informada y no chartPreviousClose", async () => {
    mockYahoo(
      { regularMarketPrice: 45061.86, regularMarketChangePercent: -1.951, chartPreviousClose: 44983.715 },
      [45061.86],
    );
    const { btc, eth } = await fetchCryptos();
    assert.equal(btc?.variacion, -1.951);
    assert.equal(eth?.valor, 45061.86);
    assert.equal((await fetchCommodities())[0].changePercent, -1.951);
  });

  test("sin variación informada compara con el cierre anterior", async () => {
    mockYahoo({ regularMarketPrice: 110, chartPreviousClose: 50 }, [90, 100, 110]);
    const { btc } = await fetchCryptos();
    assert.ok(Math.abs((btc?.variacion ?? 0) - 10) < 1e-9);
  });

  test("sin datos para calcularla devuelve null", async () => {
    mockYahoo({ regularMarketPrice: 110, chartPreviousClose: 50 }, [110]);
    assert.equal((await fetchCryptos()).btc, null);
  });
});
