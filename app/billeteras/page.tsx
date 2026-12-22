import type { Metadata } from "next";
import { Wallet } from "lucide-react";
import { Navbar, Footer } from "@/app/components/layout";
import DollarRanking from "@/app/components/billeteras/DollarRanking";
import { fetchDollarEntities } from "@/lib/api/dollar-entities";
import { fetchWalletQuotes } from "@/lib/api/wallets";
import { buildPageMetadata } from "@/lib/utils/metadata";

export const metadata: Metadata = buildPageMetadata({
  title: "Dónde comprar dólares hoy: oficial, MEP y USDT por banco y billetera — ArgyMetrics",
  description:
    "Compará a cuánto venden el dólar oficial, el MEP y el USDT los bancos y billeteras de Argentina, y calculá cuánto recibís por tu monto en cada uno.",
  path: "/billeteras",
});

export const revalidate = 60;

function SourceLink({ href, children }: { href: string; children: string }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className="font-semibold hover:underline">
      {children}
    </a>
  );
}

export default async function BilleterasPage() {
  const [{ oficial, mep }, usdt] = await Promise.all([fetchDollarEntities(), fetchWalletQuotes()]);
  const hasQuotes = oficial.length + mep.length + usdt.length > 0;

  return (
    <div className="flex min-h-screen flex-col" style={{ background: "var(--bg-primary)" }}>
      <Navbar />
      <main id="main-content" className="mx-auto w-full max-w-4xl flex-1 px-4 py-8 sm:px-6 sm:py-12">
        <header className="comparison-page-header">
          <div className="comparison-page-eyebrow">
            <Wallet aria-hidden="true" size={15} strokeWidth={2.2} />
            <span>Bancos y billeteras</span>
          </div>
          <h1>¿Dónde conviene comprar dólares?</h1>
          <p>
            Elegí dólar oficial, MEP o USDT, poné un monto y mirá en qué banco o billetera rinde más comprar
            o vender.
          </p>
        </header>

        {hasQuotes ? (
          <DollarRanking quotes={{ oficial, mep, usdt }} />
        ) : (
          <p className="text-sm" style={{ color: "var(--text-muted)" }}>
            No pudimos obtener las cotizaciones. Probá de nuevo en unos minutos.
          </p>
        )}

        <p className="mt-4 text-xs leading-relaxed" style={{ color: "var(--text-muted)" }}>
          Dólar oficial y MEP: <SourceLink href="https://comparadolar.ar">ComparaDolar</SourceLink>. USDT:{" "}
          <SourceLink href="https://criptoya.com">CriptoYa</SourceLink>. Fuera del horario de cada entidad se
          muestra su último precio. El cálculo no incluye límites, costos de transferencia ni impuestos.
          Confirmá el precio, los requisitos y las restricciones vigentes en la app antes de operar.
        </p>
      </main>
      <Footer />
    </div>
  );
}
