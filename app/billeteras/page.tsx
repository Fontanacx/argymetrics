import type { Metadata } from "next";
import { Wallet } from "lucide-react";
import { Navbar, Footer } from "@/app/components/layout";
import WalletRanking from "@/app/components/billeteras/WalletRanking";
import { fetchWalletQuotes } from "@/lib/api/wallets";
import { buildPageMetadata } from "@/lib/utils/metadata";

export const metadata: Metadata = buildPageMetadata({
  title: "Dónde comprar y vender dólar cripto (USDT) hoy — ArgyMetrics",
  description:
    "Ranking de billeteras argentinas para comprar o vender USDT: poné un monto y compará Lemon, Belo, Ripio, Fiwind y más, con las comisiones incluidas.",
  path: "/billeteras",
});

export const revalidate = 60;

export default async function BilleterasPage() {
  const wallets = await fetchWalletQuotes();

  return (
    <div className="flex min-h-screen flex-col" style={{ background: "var(--bg-primary)" }}>
      <Navbar />
      <main id="main-content" className="mx-auto w-full max-w-4xl flex-1 px-4 py-8 sm:px-6 sm:py-12">
        <header className="comparison-page-header">
          <div className="comparison-page-eyebrow">
            <Wallet aria-hidden="true" size={15} strokeWidth={2.2} />
            <span>Ranking de billeteras</span>
          </div>
          <h1>¿Dónde conviene el dólar cripto?</h1>
          <p>
            Poné un monto y mirá en qué billetera rinde más comprar o vender USDT, con la comisión de
            cada una ya incluida.
          </p>
        </header>

        {wallets.length > 0 ? (
          <WalletRanking wallets={wallets} />
        ) : (
          <p className="text-sm" style={{ color: "var(--text-muted)" }}>
            No pudimos obtener las cotizaciones. Probá de nuevo en unos minutos.
          </p>
        )}

        <p className="mt-4 text-xs leading-relaxed" style={{ color: "var(--text-muted)" }}>
          Cotizaciones de{" "}
          <a href="https://criptoya.com" target="_blank" rel="noopener noreferrer" className="font-semibold hover:underline">
            CriptoYa
          </a>
          . El USDT es una criptomoneda que sigue al dólar, no son dólares billete. El cálculo no
          incluye límites de cada billetera ni costos por retirar o transferir. Confirmá el precio en
          la app antes de operar.
        </p>
      </main>
      <Footer />
    </div>
  );
}
