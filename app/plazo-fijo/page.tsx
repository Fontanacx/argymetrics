import type { Metadata } from "next";
import { PiggyBank } from "lucide-react";
import Link from "next/link";
import { Navbar, Footer } from "@/app/components/layout";
import BankRates from "@/app/components/plazo-fijo/BankRates";
import ReturnsComparison from "@/app/components/plazo-fijo/ReturnsComparison";
import { fetchDepositRates, fetchDepositSeries } from "@/lib/api/deposits";
import { fetchInflacion } from "@/lib/api/indicators";
import { fetchPurchasingSeries } from "@/lib/api/purchasing-power";
import { formatMonthYear } from "@/lib/formatters/date";
import { buildPageMetadata } from "@/lib/utils/metadata";

export const metadata: Metadata = buildPageMetadata({
  title: "Plazo fijo hoy: tasas por banco y comparación con dólar e inflación — ArgyMetrics",
  description:
    "Tasas de plazo fijo de cada banco, cuánto ganás en 30 días y qué rindió más en cada período: plazo fijo, dólar blue, oficial, MEP o inflación.",
  path: "/plazo-fijo",
});

export const revalidate = 300;

const HEADING = "text-xl font-bold tracking-tight";

export default async function PlazoFijoPage() {
  const [purchasing, deposit, rates, inflacion] = await Promise.all([
    fetchPurchasingSeries(),
    fetchDepositSeries(),
    fetchDepositRates(),
    fetchInflacion(),
  ]);

  const canCompare = purchasing.length > 0 && deposit !== null;
  const dollars = purchasing
    .filter(({ key }) => key === "oficial" || key === "mep")
    .map(({ label, latest }) => ({ label, venta: latest }));

  return (
    <div className="flex min-h-screen flex-col" style={{ background: "var(--bg-primary)" }}>
      <Navbar />
      <main id="main-content" className="mx-auto w-full max-w-4xl flex-1 px-4 py-8 sm:px-6 sm:py-12">
        <header className="comparison-page-header">
          <div className="comparison-page-eyebrow">
            <PiggyBank aria-hidden="true" size={15} strokeWidth={2.2} />
            <span>Plazo fijo</span>
          </div>
          <h1>Plazo fijo, dólar o inflación</h1>
          <p>
            Mirá qué rindió más en el período que elijas y cuánto paga hoy cada banco por un plazo fijo a 30
            días.
          </p>
        </header>

        <section aria-labelledby="comparar" className="flex flex-col gap-4">
          <h2 id="comparar" className={HEADING} style={{ color: "var(--text-primary)" }}>
            Qué rindió más
          </h2>
          {canCompare ? (
            <ReturnsComparison series={[...purchasing, deposit]} />
          ) : (
            <p className="text-sm" style={{ color: "var(--text-muted)" }}>
              No pudimos obtener los datos históricos. Probá de nuevo en unos minutos.
            </p>
          )}
        </section>

        <section aria-labelledby="tasas" className="mt-12 flex flex-col gap-4">
          <h2 id="tasas" className={HEADING} style={{ color: "var(--text-primary)" }}>
            Cuánto paga hoy cada banco
          </h2>
          {rates.length > 0 ? (
            <BankRates
              rates={rates}
              dollars={dollars}
              inflacion={
                inflacion && { valor: inflacion.valor, mes: formatMonthYear(inflacion.fecha) }
              }
            />
          ) : (
            <p className="text-sm" style={{ color: "var(--text-muted)" }}>
              No pudimos obtener las tasas. Probá de nuevo en unos minutos.
            </p>
          )}
        </section>

        <p className="mt-6 text-xs leading-relaxed" style={{ color: "var(--text-muted)" }}>
          El plazo fijo histórico supone renovar capital e intereses todos los meses a la tasa promedio a 30
          días del BCRA. Los dólares usan el promedio del precio de venta de cada mes, sin comisiones ni
          diferencia entre compra y venta. Las tasas por banco son las informadas al BCRA para depósitos
          online y pueden variar según el monto. Rendimientos pasados no garantizan resultados futuros. Para
          actualizar un monto por inflación, usá la{" "}
          <Link href="/poder-adquisitivo" className="font-semibold hover:underline">
            calculadora de poder adquisitivo
          </Link>
          .
        </p>
      </main>
      <Footer />
    </div>
  );
}
