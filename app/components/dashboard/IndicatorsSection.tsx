import { Activity } from "lucide-react";
import { fetchDollar } from "@/lib/api/dollars";
import {
  fetchRiesgoPais,
  fetchInflacion,
  fetchInflacionHistory,
  fetchBandas,
  fetchReservas,
  fetchReservasHistory,
} from "@/lib/api/indicators";
import { fetchRiesgoPaisHistory } from "@/lib/api/historical";
import { fetchCommodities, fetchCommodityHistory } from "@/lib/api/commodities";
import { withLatest } from "@/lib/utils/history";
import {
  BandasIndicator,
  IndicatorsStrip,
  SectionShell,
} from "@/app/components/dashboard";
import { BandasIndicatorSkeleton, IndicatorsStripSkeleton } from "@/app/components/ui";

export function IndicatorsSectionSkeleton() {
  return (
    <SectionShell id="indicadores" title="Indicadores" icon={Activity}>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <IndicatorsStripSkeleton />
        </div>
        <div>
          <BandasIndicatorSkeleton />
        </div>
      </div>
    </SectionShell>
  );
}

/**
 * "Indicadores" section: Riesgo País, Inflación, Commodities, Reservas BCRA
 * and the BCRA crawling-band indicator. Self-fetches so it streams
 * independently of the rest of the dashboard.
 *
 * The band applies to the wholesale rate (Com. A 3500), so the mayorista quote
 * is what gets positioned inside it.
 */
export default async function IndicatorsSection() {
  const [
    riesgoPais,
    inflacion,
    riesgoHistory,
    inflacionHistory,
    commodities,
    goldHistory,
    brentHistory,
    gasHistory,
    bandas,
    reservas,
    reservasHistory,
    mayorista,
  ] = await Promise.all([
    fetchRiesgoPais(),
    fetchInflacion(),
    fetchRiesgoPaisHistory(),
    fetchInflacionHistory(),
    fetchCommodities(),
    fetchCommodityHistory("GC=F"), // Oro
    fetchCommodityHistory("BZ=F"), // Petróleo
    fetchCommodityHistory("NG=F"), // Gas
    fetchBandas(),
    fetchReservas(),
    fetchReservasHistory(),
    fetchDollar("mayorista"),
  ]);

  const cotizacionActual = mayorista && mayorista.venta > 0 ? mayorista.venta : undefined;

  return (
    <SectionShell id="indicadores" title="Indicadores" icon={Activity}>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <IndicatorsStrip
            riesgoPais={riesgoPais}
            inflacion={inflacion}
            riesgoHistory={withLatest(riesgoHistory, riesgoPais)}
            inflacionHistory={inflacionHistory}
            commodities={commodities}
            goldHistory={goldHistory}
            brentHistory={brentHistory}
            gasHistory={gasHistory}
            reservas={reservas}
            reservasHistory={reservasHistory}
          />
        </div>
        <div>
          <BandasIndicator
            bandas={bandas}
            cotizacionActual={cotizacionActual}
          />
        </div>
      </div>
    </SectionShell>
  );
}
