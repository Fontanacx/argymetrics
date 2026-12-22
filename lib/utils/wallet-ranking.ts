import type { WalletQuote } from "@/lib/types";

export type WalletOperation = "comprar" | "vender";
export type AmountUnit = "ars" | "usd";

export interface RankedWallet {
  wallet: WalletQuote;
  /** ARS por dólar que paga o recibe la persona. */
  price: number;
  /** Comisión ya incluida en el precio, en %; `null` si la fuente no la informa. */
  fee: number | null;
  /** Monto convertido a la otra unidad. */
  result: number;
  /** Cuánto se pierde contra la mejor opción, en la unidad del resultado. */
  loss: number;
}

/**
 * Ordena bancos y billeteras de mejor a peor para una operación y un monto.
 *
 * Al comprar dólares conviene el precio más bajo y al vender, el más alto, sin
 * importar en qué unidad se escribió el monto. Quien no publica precio para esa
 * operación queda afuera.
 */
export function rankWallets(
  wallets: WalletQuote[],
  operation: WalletOperation,
  amount: number,
  unit: AmountUnit
): RankedWallet[] {
  const buying = operation === "comprar";
  const ranked = wallets
    .flatMap((wallet) => {
      const price = buying ? wallet.precioCompra : wallet.precioVenta;
      const fee = buying ? wallet.comisionCompra : wallet.comisionVenta;
      return price === null
        ? []
        : [{ wallet, price, fee, result: unit === "ars" ? amount / price : amount * price }];
    })
    .sort((a, b) => (buying ? a.price - b.price : b.price - a.price));

  return ranked.map((row) => ({ ...row, loss: Math.abs(row.result - ranked[0].result) }));
}
