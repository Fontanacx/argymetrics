import type { WalletQuote } from "@/lib/types";

export type WalletOperation = "comprar" | "vender";
export type AmountUnit = "ars" | "usdt";

export interface RankedWallet {
  wallet: WalletQuote;
  /** ARS por USDT que paga o recibe la persona, con la comisión incluida. */
  price: number;
  /** Comisión ya incluida en el precio, en %. */
  fee: number;
  /** Monto convertido a la otra unidad. */
  result: number;
  /** Cuánto se pierde contra la mejor opción, en la unidad del resultado. */
  loss: number;
}

/**
 * Ordena las billeteras de mejor a peor para una operación y un monto.
 *
 * Al comprar USDT conviene el precio más bajo y al vender, el más alto, sin
 * importar en qué unidad se escribió el monto.
 */
export function rankWallets(
  wallets: WalletQuote[],
  operation: WalletOperation,
  amount: number,
  unit: AmountUnit
): RankedWallet[] {
  const buying = operation === "comprar";
  const ranked = wallets
    .map((wallet) => {
      const price = buying ? wallet.precioCompra : wallet.precioVenta;
      const fee = buying ? wallet.comisionCompra : wallet.comisionVenta;
      return { wallet, price, fee, result: unit === "ars" ? amount / price : amount * price };
    })
    .sort((a, b) => (buying ? a.price - b.price : b.price - a.price));

  return ranked.map((row) => ({ ...row, loss: Math.abs(row.result - ranked[0].result) }));
}
