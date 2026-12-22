import { formatARS } from "@/lib/formatters/currency";
import type { RankedWallet } from "@/lib/utils/wallet-ranking";

interface RankingTableProps {
  ranking: RankedWallet[];
  resultLabel: string;
  /** "más" when a worse wallet costs more, "menos" when it yields less. */
  lossSuffix: "más" | "menos";
  formatResult: (value: number) => string;
  formatFee: (value: number) => string;
}

const CELL = "px-2.5 py-3 sm:px-4";

export default function RankingTable({ ranking, resultLabel, lossSuffix, formatResult, formatFee }: RankingTableProps) {
  return (
    <div
      className="overflow-x-auto rounded-xl border"
      style={{ background: "var(--bg-card)", borderColor: "var(--border-primary)" }}
    >
      <table className="w-full text-xs tabular-nums sm:text-sm">
        <caption className="sr-only">Billeteras ordenadas de la más a la menos conveniente</caption>
        <thead>
          <tr className="text-xs" style={{ color: "var(--text-muted)" }}>
            <th scope="col" className={`${CELL} text-left font-semibold`}>Billetera</th>
            <th scope="col" className={`${CELL} text-right font-semibold`}>Precio por USDT</th>
            <th scope="col" className={`${CELL} text-right font-semibold`}>{resultLabel}</th>
          </tr>
        </thead>
        <tbody>
          {ranking.map(({ wallet, price, fee, result, loss }, i) => (
            <tr key={wallet.id} className="border-t" style={{ borderColor: "var(--border-subtle)" }}>
              <th scope="row" className={`${CELL} text-left font-semibold`} style={{ color: "var(--text-primary)" }}>
                <span className="mr-1.5 inline-block w-4 text-right sm:mr-2 sm:w-5 font-medium" style={{ color: "var(--text-muted)" }}>
                  {i + 1}
                </span>
                {wallet.nombre}
              </th>
              <td className={`${CELL} whitespace-nowrap text-right`} style={{ color: "var(--text-primary)" }}>
                {formatARS(price)}
                <span className="block text-[11px]" style={{ color: "var(--text-muted)" }}>
                  Comisión {fee >= 0.05 ? formatFee(fee) : "0%"}
                </span>
              </td>
              <td className={`${CELL} whitespace-nowrap text-right font-bold`} style={{ color: "var(--text-primary)" }}>
                {formatResult(result)}
                <span
                  className="block text-[11px] font-medium"
                  style={{ color: i === 0 ? "var(--color-positive)" : "var(--text-muted)" }}
                >
                  {i === 0 ? "Mejor opción" : `${formatResult(loss)} ${lossSuffix}`}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
