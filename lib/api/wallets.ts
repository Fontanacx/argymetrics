import type { CriptoYaQuote, DollarWithHistory, DollarCasa, WalletQuote } from "../types";
import { API_TIMEOUT_MS, ARGENTINADATOS_BASE, CASA_LABELS, CRIPTOYA_BASE, REVALIDATE_WALLETS } from "@/lib/constants";
import { parseEntityLogo } from "@/lib/utils/entity-logo";
import { isFiniteNumber, isRecord, readFiniteNumber } from "./guards";

const WALLETS_INFO: { key: string; nombre: string; casa: DollarCasa }[] = [
  { key: "astropay", nombre: "Dólar AstroPay", casa: "astropay" },
  { key: "cocoscrypto", nombre: "Dólar Cocos", casa: "cocos" },
  { key: "lemoncash", nombre: "Dólar Lemon", casa: "lemoncash" },
  { key: "belo", nombre: "Dólar Belo", casa: "belo" },
  { key: "buenbit", nombre: "Dólar Buenbit", casa: "buenbit" },
  { key: "ripio", nombre: "Dólar Ripio", casa: "ripio" },
  { key: "fiwind", nombre: "Dólar Fiwind", casa: "fiwind" },
  { key: "satoshitango", nombre: "Dólar SatoshiTango", casa: "satoshitango" },
  { key: "decrypto", nombre: "Dólar Decrypto", casa: "decrypto" },
  { key: "takenos", nombre: "Dólar Takenos", casa: "takenos" },
  { key: "wallbit", nombre: "Dólar Wallbit", casa: "wallbit" },
];

/** Wallets that only appear in the ranking, next to the ones above. */
const RANKING_ONLY: { key: string; nombre: string }[] = [
  { key: "letsbit", nombre: "Letsbit" },
  { key: "saldo", nombre: "Saldo" },
  { key: "tiendacrypto", nombre: "TiendaCrypto" },
  { key: "vitawallet", nombre: "Vita Wallet" },
];

/** Logo files served by ArgentinaDatos, by CriptoYa key. */
const LOGOS: Record<string, string> = {
  astropay: "astropay.png",
  belo: "belo.png",
  cocoscrypto: "cocos.png",
  decrypto: "decrypto.png",
  fiwind: "fiwind.png",
  lemoncash: "lemon.png",
  letsbit: "letsbit.png",
  ripio: "ripio.png",
  takenos: "takenos.svg",
  tiendacrypto: "tiendacrypto.png",
  vitawallet: "vitawallet.svg",
  wallbit: "wallbit.png",
};

/** CriptoYa keeps serving the last quote of exchanges that stopped reporting. */
const MAX_QUOTE_AGE_SECONDS = 3600;

/** Validates a CriptoYa quote. Without fee data, the totals equal the prices. */
function parseCriptoYaQuote(value: unknown): CriptoYaQuote | null {
  if (!isRecord(value)) return null;
  const { ask, bid } = value;
  if (!isFiniteNumber(ask) || !isFiniteNumber(bid) || ask <= 0 || bid <= 0) return null;

  const time = readFiniteNumber(value, "time");
  if (time !== undefined && Date.now() / 1000 - time > MAX_QUOTE_AGE_SECONDS) return null;

  return {
    ask,
    bid,
    totalAsk: readFiniteNumber(value, "totalAsk") || ask,
    totalBid: readFiniteNumber(value, "totalBid") || bid,
    time,
  };
}

function quoteDate({ time }: CriptoYaQuote): string {
  return (time ? new Date(time * 1000) : new Date()).toISOString();
}

/** USDT/ARS quotes by exchange key. Returns `{}` on failure. */
async function fetchCriptoYaQuotes(): Promise<Record<string, CriptoYaQuote>> {
  try {
    const res = await fetch(`${CRIPTOYA_BASE}/usdt/ars`, {
      next: { revalidate: REVALIDATE_WALLETS },
      signal: AbortSignal.timeout(API_TIMEOUT_MS),
    });

    if (!res.ok) {
      console.error(`[fetchCriptoYaQuotes] HTTP ${res.status}`);
      return {};
    }

    const data: unknown = await res.json();
    if (!isRecord(data)) {
      console.error("[fetchCriptoYaQuotes] unexpected response shape");
      return {};
    }

    const quotes: Record<string, CriptoYaQuote> = {};
    for (const [key, value] of Object.entries(data)) {
      const quote = parseCriptoYaQuote(value);
      if (quote) quotes[key] = quote;
    }
    return quotes;
  } catch (error) {
    console.error("[fetchCriptoYaQuotes] Network error:", error);
    return {};
  }
}

/** Wallet dollars for the dashboard, converter and Resumen, fees included. */
export async function fetchWalletDollars(): Promise<DollarWithHistory[]> {
  const quotes = await fetchCriptoYaQuotes();

  return WALLETS_INFO.flatMap(({ key, nombre, casa }) => {
    const quote = quotes[key];
    if (!quote) return [];
    return [
      {
        rate: {
          moneda: "USD",
          casa,
          nombre,
          compra: quote.totalBid,
          venta: quote.totalAsk,
          fechaActualizacion: quoteDate(quote),
        },
        history: [],
        variacion: null, // No historical daily variation readily available
      },
    ];
  });
}

/** Quotes for the wallet ranking, from the user's side. */
export async function fetchWalletQuotes(): Promise<WalletQuote[]> {
  const quotes = await fetchCriptoYaQuotes();
  const wallets = [
    ...WALLETS_INFO.map(({ key, casa }) => ({ key, nombre: CASA_LABELS[casa] })),
    ...RANKING_ONLY,
  ];

  return wallets.flatMap(({ key, nombre }) => {
    const quote = quotes[key];
    if (!quote) return [];
    return [
      {
        id: key,
        nombre,
        logo: parseEntityLogo(LOGOS[key] && `${ARGENTINADATOS_BASE}/static/logos/${LOGOS[key]}`),
        precioCompra: quote.totalAsk,
        precioVenta: quote.totalBid,
        comisionCompra: (quote.totalAsk / quote.ask - 1) * 100,
        comisionVenta: (1 - quote.totalBid / quote.bid) * 100,
        nota: null,
        fechaActualizacion: quoteDate(quote),
      },
    ];
  });
}
