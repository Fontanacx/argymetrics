import type { Metadata } from "next";
import { Calculator } from "lucide-react";
import Link from "next/link";
import { Navbar, Footer } from "@/app/components/layout";
import PurchasingPower from "@/app/components/poder-adquisitivo/PurchasingPower";
import { fetchPurchasingSeries } from "@/lib/api/purchasing-power";
import { formatMonthYear } from "@/lib/formatters/date";
import { buildPageMetadata } from "@/lib/utils/metadata";

export const metadata: Metadata = buildPageMetadata({
  title: "Calculadora de inflación: cuánto vale hoy tu plata — ArgyMetrics",
  description:
    "Actualizá un monto en pesos por inflación (IPC del INDEC) y compará con lo que valdría en dólar blue, oficial o MEP. Desde 2017 hasta hoy.",
  path: "/poder-adquisitivo",
});

export const revalidate = 300;

export default async function PoderAdquisitivoPage() {
  const series = await fetchPurchasingSeries();

  return (
    <div className="flex min-h-screen flex-col" style={{ background: "var(--bg-primary)" }}>
      <Navbar />
      <main id="main-content" className="mx-auto w-full max-w-4xl flex-1 px-4 py-8 sm:px-6 sm:py-12">
        <header className="comparison-page-header">
          <div className="comparison-page-eyebrow">
            <Calculator aria-hidden="true" size={15} strokeWidth={2.2} />
            <span>Poder adquisitivo</span>
          </div>
          <h1>¿Cuánto vale hoy tu plata de antes?</h1>
          <p>
            Pasá un monto en pesos de una fecha a otra según la inflación, y compará con lo que valdría si
            hubieras comprado dólares.
          </p>
        </header>

        {series.length > 0 ? (
          <>
            <PurchasingPower series={series} />
            <p className="mt-4 text-xs leading-relaxed" style={{ color: "var(--text-muted)" }}>
              Inflación: IPC nacional del INDEC, con datos hasta {formatMonthYear(series[0].latestDate).toLowerCase()}.
              Dólares: promedio del precio de venta de cada mes y, para hoy, la última cotización de venta. Es
              un cálculo aproximado, sin comisiones ni intereses. Para compararlo con un plazo fijo, mirá{" "}
              <Link href="/plazo-fijo" className="font-semibold hover:underline">
                qué rindió más
              </Link>
              .
            </p>
          </>
        ) : (
          <p className="text-sm" style={{ color: "var(--text-muted)" }}>
            No pudimos obtener los datos de inflación. Probá de nuevo en unos minutos.
          </p>
        )}
      </main>
      <Footer />
    </div>
  );
}
