import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { BarChart3, CalendarDays } from "lucide-react";
import { Navbar, Footer } from "@/app/components/layout";
import { fetchMarketSnapshot } from "@/lib/api/market-snapshot";
import DailyInsights from "@/app/components/DailyInsights";
import { DatePicker } from "@/app/components/insights/DatePicker";
import { computeSemaforo } from "@/lib/utils/semaforo";
import { generateBriefingText } from "@/lib/utils/briefing-generator";
import { buildBriefingInput } from "@/lib/utils/briefing-input";
import { todayBuenosAiresISO } from "@/lib/utils/bandas";
import { parseTimeTravelDate } from "@/lib/utils/time-travel";
import { buildPageMetadata } from "@/lib/utils/metadata";

export const metadata: Metadata = buildPageMetadata({
  title: "Resumen del Día — ArgyMetrics",
  description:
    "Resumen diario del mercado argentino: dólar, brecha, riesgo país, inflación, acciones y cripto, con consulta por fecha.",
  path: "/insights",
});

export const revalidate = 0;

/** The tab sparklines only draw the last week, so nothing else is serialized. */
const recent = <T,>(history: T[]): T[] => history.slice(-7);

export default async function InsightsPage(props: { searchParams: Promise<{ [key: string]: string | string[] | undefined }> }) {
  const searchParams = await props.searchParams;
  const today = todayBuenosAiresISO();
  const pastDate = parseTimeTravelDate(searchParams.date, today);

  // Invalid, future or out-of-range dates (and today's) go to the live view.
  if (searchParams.date !== undefined && pastDate === null) redirect("/insights");

  const isTimeTravel = pastDate !== null;
  const snapshot = await fetchMarketSnapshot(pastDate);
  const { histories } = snapshot;

  const briefingInput = buildBriefingInput(snapshot, pastDate ?? today);
  const semaforoItems = computeSemaforo(briefingInput);
  const briefingText = generateBriefingText(briefingInput);

  return (
    <div
      className="flex min-h-screen flex-col"
      style={{ background: "var(--bg-primary)" }}
    >
      <Navbar />
      <main id="main-content" className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        <header className="insights-page-hero">
          <div className="insights-page-hero-top">
            <div className="insights-page-hero-title">
              <div className="insights-page-hero-mark" aria-hidden="true">
                <BarChart3 size={26} strokeWidth={1.8} />
              </div>
              <div>
                <p className="insights-page-hero-eyebrow">ArgyMetrics / inteligencia de mercado</p>
                <h1>Resumen del Día</h1>
                <p className="insights-page-hero-subtitle">Análisis inteligente del mercado argentino</p>
              </div>
            </div>

            <div className="insights-page-hero-status">
              <span className={`insights-live-status${isTimeTravel ? " is-history" : ""}`}>
                <span className="insights-live-dot" aria-hidden="true" />
                {isTimeTravel ? "Lectura histórica" : "Mercado en vivo"}
              </span>
              <span className="insights-page-hero-date">{briefingInput.date}</span>
            </div>
          </div>

          <div className="insights-page-hero-footer">
            <div className="insights-page-hero-context">
              <CalendarDays aria-hidden="true" size={15} />
              <span>{isTimeTravel ? "Consultando una fecha anterior" : "Datos de la jornada"}</span>
            </div>
            <DatePicker />
          </div>
        </header>

        <div className="mt-7 sm:mt-8">
          <DailyInsights
            dollars={snapshot.dollars}
            cryptos={snapshot.cryptos}
            cryptoHistory={{ btc: recent(histories.btc), eth: recent(histories.eth) }}
            riesgoPais={snapshot.riesgoPais}
            inflacion={snapshot.inflacion}
            commodities={snapshot.commodities}
            indicatorHistory={{
              riesgoPais: recent(histories.riesgoPais),
              inflacion: recent(histories.inflacion),
              gold: recent(histories.gold),
              brent: recent(histories.brent),
            }}
            walletDollars={snapshot.walletDollars}
            stocks={snapshot.stocks.map((s) => ({ ...s, history: recent(s.history) }))}
            briefing={{ input: briefingInput, text: briefingText, semaforo: semaforoItems }}
          />
        </div>
      </main>
      <Footer />
    </div>
  );
}
