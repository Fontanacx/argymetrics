import { redirect } from "next/navigation";
import { BarChart3, CalendarDays } from "lucide-react";
import { Navbar, Footer } from "@/app/components/layout";
import { fetchDollarsWithHistory, fetchRiesgoPaisHistory, fetchFullDollarHistory } from "@/lib/api/historical";
import { fetchRiesgoPais, fetchInflacion, fetchInflacionHistory } from "@/lib/api/indicators";
import { fetchCommodities, fetchCommodityHistory } from "@/lib/api/commodities";
import { fetchCryptos, fetchCryptoHistory } from "@/lib/api/crypto";
import { fetchWalletDollars } from "@/lib/api/wallets";
import { getArgentineStocks } from "@/lib/api/stocks";
import DailyInsights from "@/app/components/DailyInsights";
import { DatePicker } from "@/app/components/insights/DatePicker";
import { computeSemaforo } from "@/lib/utils/semaforo";
import { generateBriefingText } from "@/lib/utils/briefing-generator";
import { formatMonthYear } from "@/lib/formatters/date";
import { todayBuenosAiresISO } from "@/lib/utils/bandas";
import {
  MIN_TIME_TRAVEL_DATE,
  computeBrechaAsOf,
  findValueAsOf,
  parseTimeTravelDate,
  shiftISODate,
} from "@/lib/utils/time-travel";
import type { BriefingInput } from "@/lib/types";

export const revalidate = 0;

/** Entries per series sent to the client, whatever the range fetched. */
const CLIENT_HISTORY_DAYS = 365;

export default async function InsightsPage(props: { searchParams: Promise<{ [key: string]: string | string[] | undefined }> }) {
  const searchParams = await props.searchParams;
  const today = todayBuenosAiresISO();
  const dateParam = parseTimeTravelDate(searchParams.date, today);

  // Invalid, future or out-of-range dates (and today's) go to the live view.
  if (searchParams.date !== undefined && dateParam === null) redirect("/insights");

  // Past dates need the series back to MIN_TIME_TRAVEL_DATE; the live view only
  // uses the last year.
  const historyDays = dateParam
    ? Math.ceil((Date.parse(today) - Date.parse(MIN_TIME_TRAVEL_DATE)) / 86_400_000) + 1
    : CLIENT_HISTORY_DAYS;
  const yahooRange = dateParam ? "5y" : "1y";

  const [
    dollars, 
    riesgoPais, 
    inflacion, 
    commodities, 
    cryptos, 
    riesgoHistory, 
    blueHistory,
    oficialHistory,
    mepHistory,
    cclHistory,
    stocks,
    btcHistory,
    ethHistory,
    inflacionHistory,
    goldHistory,
    brentHistory,
    walletDollars,
    criptoHistoryFull
  ] = await Promise.all([
    fetchDollarsWithHistory(),
    fetchRiesgoPais(),
    fetchInflacion(),
    fetchCommodities(),
    fetchCryptos(),
    fetchRiesgoPaisHistory(historyDays),
    fetchFullDollarHistory("blue", historyDays),
    fetchFullDollarHistory("oficial", historyDays),
    fetchFullDollarHistory("bolsa", historyDays),
    fetchFullDollarHistory("contadoconliqui", historyDays),
    getArgentineStocks(yahooRange),
    fetchCryptoHistory("BTC-USD", yahooRange),
    fetchCryptoHistory("ETH-USD", yahooRange),
    fetchInflacionHistory(),
    fetchCommodityHistory("GC=F", yahooRange),
    fetchCommodityHistory("BZ=F", yahooRange),
    fetchWalletDollars(),
    fetchFullDollarHistory("cripto", historyDays)
  ]);

  // Safely extract the target currencies with guaranteed fallbacks
  const rawBlue = dollars.find(d => d.rate.casa === "blue") || { rate: { venta: 0 }, variacion: 0, history: [] };
  const rawOficial = dollars.find(d => d.rate.casa === "oficial") || { rate: { venta: 0 }, variacion: 0, history: [] };
  const rawMep = dollars.find(d => d.rate.casa === "bolsa") || { rate: { venta: 0 }, variacion: 0, history: [] };
  const rawCcl = dollars.find(d => d.rate.casa === "contadoconliqui") || { rate: { venta: 0 }, variacion: 0, history: [] };
  const rawCripto = dollars.find(d => d.rate.casa === "cripto") || { rate: { venta: 0 }, variacion: 0, history: [] };
  
  const rawGold = commodities.find(c => c.name === "ORO");
  const rawBrent = commodities.find(c => c.name === "PETROLEO BRENT");

  // --- TIME TRAVEL LOGIC ---
  const asOfDate = dateParam ?? today;
  const isTimeTravel = !!dateParam;

  function findHistMatch<K extends string>(
    history: ({ fecha: string } & Record<K, number>)[],
    target: string,
    valKey: K
  ): { val: number; var: number | null } {
    const match = findValueAsOf(history, target, (entry) => entry[valKey]);
    return { val: match?.value ?? 0, var: match?.variation ?? null };
  }

  const blue = isTimeTravel ? findHistMatch(blueHistory, asOfDate, "venta") : { val: rawBlue.rate.venta, var: rawBlue.variacion };
  const oficial = isTimeTravel ? findHistMatch(oficialHistory, asOfDate, "venta") : { val: rawOficial.rate.venta, var: rawOficial.variacion };
  const mep = isTimeTravel ? findHistMatch(mepHistory, asOfDate, "venta") : { val: rawMep.rate.venta, var: rawMep.variacion };
  const ccl = isTimeTravel ? findHistMatch(cclHistory, asOfDate, "venta") : { val: rawCcl.rate.venta, var: rawCcl.variacion };
  const cripto = isTimeTravel ? findHistMatch(criptoHistoryFull, asOfDate, "venta") : { val: rawCripto.rate.venta, var: rawCripto.variacion };
  const gold = isTimeTravel ? findHistMatch(goldHistory, asOfDate, "valor") : { val: rawGold?.price || 0, var: rawGold?.changePercent || null };
  const brent = isTimeTravel ? findHistMatch(brentHistory, asOfDate, "valor") : { val: rawBrent?.price || 0, var: rawBrent?.changePercent || null };
  const rp = isTimeTravel ? findHistMatch(riesgoHistory, asOfDate, "valor") : { val: riesgoPais?.valor || 0, var: null }; // handled below for weekly

  const rawBtc = cryptos.btc || { valor: 0, variacion: null };
  const rawEth = cryptos.eth || { valor: 0, variacion: null };
  const btc = isTimeTravel ? findHistMatch(btcHistory, asOfDate, "valor") : { val: rawBtc.valor, var: rawBtc.variacion };
  const eth = isTimeTravel ? findHistMatch(ethHistory, asOfDate, "valor") : { val: rawEth.valor, var: rawEth.variacion };

  // Wallets don't have native historical APIs. If Time Travelling, we scale current prices by the generic crypto devaluation
  const criptoRatio = rawCripto.rate.venta > 0 ? (cripto.val / rawCripto.rate.venta) : 1;
  const currentWallets = walletDollars.map(w => ({
     name: w.rate.casa,
     compra: isTimeTravel ? w.rate.compra * criptoRatio : w.rate.compra,
     venta: isTimeTravel ? w.rate.venta * criptoRatio : w.rate.venta
  }));

  // Inflacion is tricky as it's monthly
  let inflacionVal = inflacion?.valor || 0;
  let inflacionDate = inflacion?.fecha || "";
  if (isTimeTravel && asOfDate.length >= 7) {
    const targetMonth = asOfDate.substring(0, 7); // YYYY-MM
    for (let i = inflacionHistory.length - 1; i >= 0; i--) {
      if (inflacionHistory[i].fecha <= targetMonth + "-31") {
         inflacionVal = inflacionHistory[i].valor;
         inflacionDate = inflacionHistory[i].fecha;
         break;
      }
    }
  }

  // Calculations
  const brechaBlueOficial = oficial.val > 0 ? ((blue.val - oficial.val) / oficial.val) * 100 : 0;
  
  // By calendar date, not by position: the history may not include today yet.
  const brechaBlueYesterday = computeBrechaAsOf(blueHistory, oficialHistory, shiftISODate(asOfDate, -1));

  // RP weekly change
  const rpWeekAgo = findValueAsOf(riesgoHistory, shiftISODate(asOfDate, -7), (entry) => entry.valor);
  const rpWeeklyChange =
    rpWeekAgo && rpWeekAgo.value > 0 && rp.val > 0
      ? ((rp.val - rpWeekAgo.value) / rpWeekAgo.value) * 100
      : null;

  // Stocks
  const currentStocks = stocks.map(s => {
    if (!isTimeTravel) return { symbol: s.symbol, name: s.name, variation: s.variation };
    const stockMatch = findHistMatch(s.history, asOfDate, "valor");
    return { symbol: s.symbol, name: s.name, variation: stockMatch.var };
  });

  const stocksEnVerde = currentStocks.filter(s => s.variation !== null && s.variation > 0).length;
  const stocksEnRojo = currentStocks.filter(s => s.variation !== null && s.variation < 0).length;

  // MEP 7d average
  let mep7dAverage: number | null = null;
  const filteredMepHist = isTimeTravel ? mepHistory.filter(h => h.fecha <= asOfDate) : mepHistory;
  if (filteredMepHist.length >= 7) {
    const last7 = filteredMepHist.slice(-7);
    const sum = last7.reduce((acc, curr) => acc + curr.venta, 0);
    mep7dAverage = sum / 7;
  }

  // Cripto and Wallets setup
  const criptoHistory = criptoHistoryFull.slice(-30);
  // Re-use current raw cryptos for wallet variations (TimeTravel doesn't affect tabs view)
  const rawCriptoVar = dollars.find(d => d.rate.casa === "cripto")?.variacion || 0;
  const enrichedWalletDollars = walletDollars?.map((w) => ({
    ...w,
    history: criptoHistory,
    variacion: rawCriptoVar,
  })) || [];

  // Formatting date for string template: e.g. "lunes 24 de marzo de 2026"
  // When back in time, we parse the raw YYYY-MM-DD
  const parseDate = new Date(asOfDate + "T12:00:00Z");
  const dateStr = parseDate.toLocaleDateString("es-AR", { 
    timeZone: "America/Argentina/Buenos_Aires",
    weekday: "long", day: "numeric", month: "long", year: "numeric" 
  });

  const briefingInput: BriefingInput = {
    date: dateStr,
    blue: { value: blue.val, variation: blue.var },
    oficial: { value: oficial.val, variation: oficial.var },
    mep: { value: mep.val, variation: mep.var },
    ccl: { value: ccl.val, variation: ccl.var },
    cripto: { value: cripto.val, variation: cripto.var },
    brechaBlueOficial,
    brechaBlueYesterday,
    riesgoPais: { value: rp.val, weeklyChange: rpWeeklyChange },
    inflacion: {
      value: inflacionVal,
      date: inflacionDate ? formatMonthYear(inflacionDate) : "",
    },
    gold: { value: gold.val, variation: gold.var },
    brent: { value: brent.val, variation: brent.var },
    stocks: currentStocks,
    stocksEnVerde,
    stocksEnRojo,
    mep7dAverage,
    btc: { value: btc.val, variation: btc.var },
    eth: { value: eth.val, variation: eth.var },
    wallets: currentWallets
  };


  const recent = <T,>(history: T[]): T[] => history.slice(-CLIENT_HISTORY_DAYS);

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
              <span className="insights-page-hero-date">{dateStr}</span>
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
             dollars={dollars}
             cryptos={cryptos}
             cryptoHistory={{ btc: recent(btcHistory), eth: recent(ethHistory) }}
             riesgoPais={riesgoPais}
             inflacion={inflacion}
             commodities={commodities}
             indicatorHistory={{
               riesgoPais: recent(riesgoHistory),
               inflacion: inflacionHistory,
               gold: recent(goldHistory),
               brent: recent(brentHistory),
             }}
             walletDollars={enrichedWalletDollars}
             stocks={stocks.map((s) => ({ ...s, history: recent(s.history) }))}
             briefing={{ input: briefingInput, text: briefingText, semaforo: semaforoItems }}
           />
        </div>
      </main>
      <Footer />
    </div>
  );
}
