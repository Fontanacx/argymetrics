import { formatARS } from "@/lib/formatters/currency";
import EntityLogo from "@/app/components/ui/EntityLogo";
import type { RankedWallet } from "@/lib/utils/wallet-ranking";
import EntityName from "@/app/components/ui/EntityName";
import { getEntityLink } from "@/lib/constants/entity-links";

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

const CELL = "px-1.5 py-3 first:pl-2.5 last:pr-2.5 sm:px-4 sm:first:pl-4 sm:last:pr-4";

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
          {ranking.map(({ wallet, price, fee, result, loss }, i) => {
            const detail =
              wallet.nota ?? (fee === null ? null : `Comisión ${fee >= 0.05 ? formatFee(fee) : "0%"}`);
            return (
            <tr key={wallet.id} className="border-t" style={{ borderColor: "var(--border-subtle)" }}>
              <th scope="row" className={`${CELL} text-left font-semibold`} style={{ color: "var(--text-primary)" }}>
                <span className="flex items-center gap-1.5 sm:gap-3">
                  <span className="hidden w-5 shrink-0 text-right font-medium sm:inline" style={{ color: "var(--text-muted)" }}>
                    {i + 1}
                  </span>
                  <EntityLogo logo={wallet.logo} entidad={wallet.nombre} compact />
                  <span>
                    <EntityName nombre={wallet.nombre} href={getEntityLink(wallet.nombre)} />
                    {detail && (
                      <span className="block text-[11px] font-normal" style={{ color: "var(--text-muted)" }}>
                        {detail}
                      </span>
                    )}
                  </span>
                </span>
              </th>
              <td className={`${CELL} whitespace-nowrap text-right`} style={{ color: "var(--text-primary)" }}>
                {formatARS(price)}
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
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
