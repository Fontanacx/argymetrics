import { formatARS } from "@/lib/formatters/currency";
import EntityLogo from "@/app/components/ui/EntityLogo";
import type { RankedWallet } from "@/lib/utils/wallet-ranking";

interface RankingTableProps {
  ranking: RankedWallet[];
  resultLabel: string;
  /** "más" when a worse wallet costs more, "menos" when it yields less. */
  lossSuffix: "más" | "menos";
  formatResult: (value: number) => string;
  formatFee: (value: number) => string;
}

/** Ties with the first one are also the best option. */
const isBest = (loss: number) => loss < 0.005;

const CELL = "px-2 py-3 sm:px-4";

export default function RankingTable({ ranking, resultLabel, lossSuffix, formatResult, formatFee }: RankingTableProps) {
  return (
    <div
      className="overflow-x-auto rounded-xl border"
      style={{ background: "var(--bg-card)", borderColor: "var(--border-primary)" }}
    >
      <table className="w-full text-xs tabular-nums sm:text-sm">
        <caption className="sr-only">Bancos y billeteras ordenados de la más a la menos conveniente</caption>
        <thead>
          <tr className="text-xs" style={{ color: "var(--text-muted)" }}>
            <th scope="col" className={`${CELL} text-left font-semibold`}>Entidad</th>
            <th scope="col" className={`${CELL} text-right font-semibold`}>Precio</th>
            <th scope="col" className={`${CELL} text-right font-semibold`}>{resultLabel}</th>
          </tr>
        </thead>
        <tbody>
          {ranking.map(({ wallet, price, fee, result, loss }, i) => (
            <tr key={wallet.id} className="border-t" style={{ borderColor: "var(--border-subtle)" }}>
              <th scope="row" className={`${CELL} text-left font-semibold`} style={{ color: "var(--text-primary)" }}>
                <span className="flex items-center gap-1.5 sm:gap-3">
                  <span className="w-3.5 shrink-0 text-right font-medium sm:w-5" style={{ color: "var(--text-muted)" }}>
                    {i + 1}
                  </span>
                  <EntityLogo logo={wallet.logo} entidad={wallet.nombre} compact />
                  <span>
                    {wallet.nombre}
                    {wallet.nota && (
                      <span className="block text-[11px] font-normal" style={{ color: "var(--text-muted)" }}>
                        {wallet.nota}
                      </span>
                    )}
                  </span>
                </span>
              </th>
              <td className={`${CELL} whitespace-nowrap text-right`} style={{ color: "var(--text-primary)" }}>
                {formatARS(price)}
                {fee !== null && (
                  <span className="block text-[11px]" style={{ color: "var(--text-muted)" }}>
                    Comisión {fee >= 0.05 ? formatFee(fee) : "0%"}
                  </span>
                )}
              </td>
              <td className={`${CELL} whitespace-nowrap text-right font-bold`} style={{ color: "var(--text-primary)" }}>
                {formatResult(result)}
                <span
                  className="block text-[11px] font-medium"
                  style={{ color: isBest(loss) ? "var(--color-positive)" : "var(--text-muted)" }}
                >
                  {isBest(loss) ? "Mejor opción" : `${formatResult(loss)} ${lossSuffix}`}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
