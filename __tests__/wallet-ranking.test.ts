import { afterEach, describe, mock, test } from "node:test";
import assert from "node:assert/strict";
import { fetchWalletDollars, fetchWalletQuotes } from "@/lib/api/wallets";
import type { WalletQuote } from "@/lib/types";
import { rankWallets } from "@/lib/utils/wallet-ranking";

const wallet = (id: string, precioCompra: number, precioVenta: number | null): WalletQuote => ({
  id,
  nombre: id,
  logo: null,
  precioCompra,
  precioVenta,
  comisionCompra: 0,
  comisionVenta: 0,
  nota: null,
  fechaActualizacion: "2026-12-21T21:00:00.000Z",
});

// "a" es la mejor para comprar y "b" para vender.
const wallets = [wallet("c", 2000, 1000), wallet("b", 1800, 1600), wallet("a", 1600, 1500)];
const ids = (rows: { wallet: WalletQuote }[]) => rows.map((r) => r.wallet.id);

describe("rankWallets", () => {
  test("comprar: gana el precio más bajo, en pesos o en USDT", () => {
    const enPesos = rankWallets(wallets, "comprar", 160000, "ars");
    assert.deepEqual(ids(enPesos), ["a", "b", "c"]);
    assert.equal(enPesos[0].result, 100);
    assert.equal(enPesos[2].loss, 20); // recibe 80 USDT en vez de 100

    const enUsdt = rankWallets(wallets, "comprar", 10, "usd");
    assert.deepEqual(ids(enUsdt), ["a", "b", "c"]);
    assert.equal(enUsdt[0].result, 16000);
    assert.equal(enUsdt[1].loss, 2000); // paga $ 2.000 de más
  });

  test("vender: gana el precio más alto, en pesos o en USDT", () => {
    const enUsdt = rankWallets(wallets, "vender", 10, "usd");
    assert.deepEqual(ids(enUsdt), ["b", "a", "c"]);
    assert.equal(enUsdt[0].result, 16000);
    assert.equal(enUsdt[1].loss, 1000);

    const enPesos = rankWallets(wallets, "vender", 16000, "ars");
    assert.deepEqual(ids(enPesos), ["b", "a", "c"]);
    assert.equal(enPesos[0].result, 10);
    assert.equal(enPesos[2].loss, 6); // necesita 16 USDT en vez de 10
  });

  test("quien no publica precio de venta queda afuera al vender", () => {
    const rows = [wallet("a", 1600, null), wallet("b", 1700, 1500)];
    assert.deepEqual(ids(rankWallets(rows, "vender", 10, "usd")), ["b"]);
    assert.deepEqual(ids(rankWallets(rows, "comprar", 10, "usd")), ["a", "b"]);
  });

  test("sin billeteras devuelve una lista vacía", () => {
    assert.deepEqual(rankWallets([], "comprar", 100, "ars"), []);
  });
});

describe("cotizaciones de CriptoYa", () => {
  afterEach(() => mock.restoreAll());

  test("usa el precio con comisión y descarta las cotizaciones viejas", async () => {
    const time = Math.floor(Date.now() / 1000);
    mock.method(globalThis, "fetch", async () =>
      Response.json({
        lemoncash: { ask: 1000, totalAsk: 1005, bid: 900, totalBid: 891, time },
        belo: { ask: 1010, bid: 905, time },
        ripio: { ask: 500, totalAsk: 500, bid: 499, totalBid: 499, time: time - 7200 },
        saldo: { ask: 0, totalAsk: 0, bid: 900, totalBid: 900, time },
        binancep2p: { ask: 990, totalAsk: 990, bid: 980, totalBid: 980, time },
      }),
    );

    const quotes = await fetchWalletQuotes();
    assert.deepEqual(quotes.map((q) => q.id).sort(), ["belo", "lemoncash"]);
    const lemon = quotes.find((q) => q.id === "lemoncash");
    assert.equal(lemon?.precioCompra, 1005);
    assert.equal(lemon?.precioVenta, 891);
    assert.ok(Math.abs((lemon?.comisionCompra ?? 0) - 0.5) < 1e-9);
    assert.ok(Math.abs((lemon?.comisionVenta ?? 0) - 1) < 1e-9);
    assert.equal(quotes.find((q) => q.id === "belo")?.precioCompra, 1010);

    const [dollar] = (await fetchWalletDollars()).filter((d) => d.rate.casa === "lemoncash");
    assert.deepEqual([dollar.rate.compra, dollar.rate.venta], [891, 1005]);
  });
});
