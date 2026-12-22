import type { DollarCasa, PurchasingSeries } from "../types";
import { buildPriceIndex, monthlyAverages } from "@/lib/utils/purchasing-power";
import { fetchAllDollars } from "./dollars";
import { fetchDollarHistorySince } from "./historical";
import { fetchInflacionHistory } from "./indicators";

/** INDEC's national IPC starts here; earlier official data is not comparable. */
const FIRST_MONTH = "2017-01";

const DOLLARS: { key: PurchasingSeries["key"]; casa: DollarCasa; label: string }[] = [
  { key: "blue", casa: "blue", label: "dólar blue" },
  { key: "oficial", casa: "oficial", label: "dólar oficial" },
  { key: "mep", casa: "bolsa", label: "dólar MEP" },
];

/**
 * Monthly series for the purchasing-power calculator. The IPC is always first;
 * without it the result is `[]`, and a missing dollar is simply omitted.
 */
export async function fetchPurchasingSeries(): Promise<PurchasingSeries[]> {
  const [inflacion, rates, ...histories] = await Promise.all([
    fetchInflacionHistory(),
    fetchAllDollars(),
    ...DOLLARS.map(({ casa }) => fetchDollarHistorySince(casa, `${FIRST_MONTH}-01`)),
  ]);

  const published = inflacion.filter(({ fecha }) => fecha.slice(0, 7) >= FIRST_MONTH);
  const last = published[published.length - 1];
  if (!last) return [];

  const monthly = buildPriceIndex(published);
  const ipc: PurchasingSeries = {
    key: "ipc",
    label: "inflación",
    monthly,
    latest: monthly[last.fecha.slice(0, 7)],
    latestDate: last.fecha,
  };

  const dollars = DOLLARS.flatMap(({ key, casa, label }, i): PurchasingSeries[] => {
    const history = histories[i];
    const close = history[history.length - 1];
    if (!close) return [];
    const live = rates.find((r) => r.casa === casa);
    return [
      {
        key,
        label,
        monthly: monthlyAverages(history),
        latest: live?.venta ?? close.venta,
        latestDate: live?.fechaActualizacion ?? close.fecha,
      },
    ];
  });

  return [ipc, ...dollars];
}
