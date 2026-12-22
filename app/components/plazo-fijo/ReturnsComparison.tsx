"use client";

import { useState } from "react";
import type { PurchasingSeries } from "@/lib/types";
import { parseAmountInput } from "@/lib/formatters/amount";
import { formatARS, formatPercent, formatPercentUnsigned } from "@/lib/formatters/currency";
import { formatMonthYear } from "@/lib/formatters/date";
import { compareReturns, type ReturnRow } from "@/lib/utils/term-deposit";
import AmountInput from "@/app/components/ui/AmountInput";
import MonthSelect from "@/app/components/ui/MonthSelect";

const LABELS: Record<ReturnRow["key"], string> = {
  plazoFijo: "Plazo fijo",
  blue: "Dólar blue",
  oficial: "Dólar oficial",
  mep: "Dólar MEP",
  ipc: "Inflación",
  pesos: "Pesos sin invertir",
};

const CELL = "px-2.5 py-3 sm:px-4";

const monthLabel = (month: string) => formatMonthYear(`${month}-01`).toLowerCase();

function ReturnsTable({ rows }: { rows: ReturnRow[] }) {
  return (
    <div
      className="overflow-x-auto rounded-xl border"
      style={{ background: "var(--bg-card)", borderColor: "var(--border-primary)" }}
    >
      <table className="w-full text-xs tabular-nums sm:text-sm">
        <caption className="sr-only">Resultado de cada alternativa, de mejor a peor</caption>
        <thead>
          <tr className="text-xs" style={{ color: "var(--text-muted)" }}>
            <th scope="col" className={`${CELL} text-left font-semibold`}>Alternativa</th>
            <th scope="col" className={`${CELL} text-right font-semibold`}>Terminás con</th>
            <th scope="col" className={`${CELL} text-right font-semibold`}>Contra la inflación</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(({ key, value, nominal, real }) => {
            const isReference = key === "ipc";
            return (
              <tr
                key={key}
                className="border-t"
                style={{
                  borderColor: "var(--border-subtle)",
                  background: isReference ? "var(--bg-primary)" : undefined,
                }}
              >
                <th scope="row" className={`${CELL} text-left font-semibold`} style={{ color: "var(--text-primary)" }}>
                  {LABELS[key]}
                  {isReference && (
                    <span className="block text-[11px] font-normal" style={{ color: "var(--text-muted)" }}>
                      Para no perder poder de compra
                    </span>
                  )}
                </th>
                <td className={`${CELL} whitespace-nowrap text-right font-bold`} style={{ color: "var(--text-primary)" }}>
                  {formatARS(value)}
                  <span className="block text-[11px] font-medium" style={{ color: "var(--text-muted)" }}>
                    {formatPercent(nominal)}
                  </span>
                </td>
                <td
                  className={`${CELL} whitespace-nowrap text-right font-semibold`}
                  style={{
                    color: isReference
                      ? "var(--text-muted)"
                      : real >= 0
                        ? "var(--color-positive)"
                        : "var(--color-negative)",
                  }}
                >
                  {isReference ? "—" : formatPercent(real)}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

/** What each alternative returned between two months. */
export default function ReturnsComparison({ series }: { series: PurchasingSeries[] }) {
  // The IPC sets the last month: every option is compared over the same period.
  const months = Object.keys(series.find((s) => s.key === "ipc")?.monthly ?? {}).sort().reverse();
  const last = months[0];

  const [text, setText] = useState("100.000");
  const [from, setFrom] = useState(months[12] ?? months[months.length - 1]);
  const [to, setTo] = useState(last);

  const changeFrom = (month: string) => {
    setFrom(month);
    if (to <= month) setTo(last);
  };

  const amount = parseAmountInput(text);
  const rows = amount > 0 ? compareReturns(series, amount, from, to) : [];
  const winner = rows.find((row) => row.key !== "ipc" && row.key !== "pesos");

  return (
    <div className="flex flex-col gap-5">
      <div
        className="flex flex-col gap-4 rounded-xl border p-4 sm:flex-row sm:p-5"
        style={{ background: "var(--bg-card)", borderColor: "var(--border-primary)", boxShadow: "var(--shadow-card)" }}
      >
        <AmountInput id="monto-comparar" label="Monto en pesos" value={text} onChange={setText} />
        <MonthSelect id="desde" label="Desde" value={from} onChange={changeFrom} months={months.slice(1)} />
        <MonthSelect id="hasta" label="Hasta" value={to} onChange={setTo} months={months.filter((m) => m > from)} />
      </div>

      {winner ? (
        <>
          <div
            role="status"
            className="rounded-xl border p-4 sm:p-5"
            style={{ background: "var(--color-accent-light)", borderColor: "var(--color-accent)" }}
          >
            <p className="text-sm" style={{ color: "var(--text-secondary)" }}>
              De {monthLabel(from)} a {monthLabel(to)} rindió más
            </p>
            <p
              className="mt-1 text-2xl font-extrabold tracking-tight sm:text-3xl"
              style={{ color: "var(--text-primary)" }}
            >
              {LABELS[winner.key]}: {formatPercent(winner.nominal)}
            </p>
            <p className="mt-1 text-sm" style={{ color: "var(--text-secondary)" }}>
              {winner.real >= 0
                ? `Le ganó a la inflación por ${formatPercentUnsigned(winner.real)}.`
                : `Aun así perdió ${formatPercentUnsigned(-winner.real)} contra la inflación.`}
            </p>
          </div>
          <ReturnsTable rows={rows} />
        </>
      ) : (
        <p role="status" className="py-8 text-center text-sm" style={{ color: "var(--text-muted)" }}>
          Escribí un monto para comparar.
        </p>
      )}
    </div>
  );
}
