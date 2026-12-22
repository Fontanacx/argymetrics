"use client";

import { useState } from "react";
import type { PurchasingSeries } from "@/lib/types";
import { parseAmountInput } from "@/lib/formatters/amount";
import { formatARS, formatPercentUnsigned, formatUSD } from "@/lib/formatters/currency";
import { formatMonthYear } from "@/lib/formatters/date";
import { TODAY, convertAmount } from "@/lib/utils/purchasing-power";
import AmountInput from "@/app/components/ui/AmountInput";
import MonthSelect from "@/app/components/ui/MonthSelect";

function monthLabel(month: string): string {
  return month === TODAY ? "hoy" : formatMonthYear(`${month}-01`).toLowerCase();
}

/** One dollar: equivalent amount and how it compares with inflation. */
function DollarCard({
  series,
  amount,
  from,
  to,
  byInflation,
}: {
  series: PurchasingSeries;
  amount: number;
  from: string;
  to: string;
  byInflation: number;
}) {
  const value = convertAmount(series, amount, from, to);
  const gap = value === null ? 0 : (value / byInflation - 1) * 100;

  return (
    <li
      className="rounded-xl border p-4"
      style={{ background: "var(--bg-card)", borderColor: "var(--border-primary)", boxShadow: "var(--shadow-card)" }}
    >
      <p className="text-xs font-medium" style={{ color: "var(--text-muted)" }}>
        Según el {series.label}
      </p>
      {value === null ? (
        <p className="mt-1 text-sm" style={{ color: "var(--text-secondary)" }}>
          Sin datos para esas fechas
        </p>
      ) : (
        <>
          <p className="mt-1 text-lg font-bold tabular-nums" style={{ color: "var(--text-primary)" }}>
            {formatARS(value)}
          </p>
          <p className="mt-1 text-xs leading-relaxed" style={{ color: "var(--text-secondary)" }}>
            Eran {formatUSD(amount / series.monthly[from])}.{" "}
            {Math.abs(gap) < 0.05
              ? "Igual que la inflación."
              : `${formatPercentUnsigned(Math.abs(gap))} ${gap > 0 ? "más" : "menos"} que por inflación.`}
          </p>
        </>
      )}
    </li>
  );
}

/** Converts pesos between two dates by inflation and by each dollar. */
export default function PurchasingPower({ series }: { series: PurchasingSeries[] }) {
  const [ipc, ...dollars] = series;
  const months = Object.keys(ipc.monthly).sort().reverse();

  const [text, setText] = useState("100.000");
  const [from, setFrom] = useState(() => {
    const threeYearsAgo = `${Number(months[0].slice(0, 4)) - 3}-01`;
    return months.includes(threeYearsAgo) ? threeYearsAgo : months[months.length - 1];
  });
  const [to, setTo] = useState(TODAY);

  const amount = parseAmountInput(text);
  const byInflation = convertAmount(ipc, amount, from, to) ?? 0;
  const forward = to === TODAY || to > from;
  const lost = byInflation > 0 ? (1 - amount / byInflation) * 100 : 0;

  return (
    <div className="flex flex-col gap-5">
      <div
        className="flex flex-col gap-4 rounded-xl border p-4 sm:flex-row sm:p-5"
        style={{ background: "var(--bg-card)", borderColor: "var(--border-primary)", boxShadow: "var(--shadow-card)" }}
      >
        <AmountInput id="monto" label="Monto en pesos" value={text} onChange={setText} />
        <MonthSelect id="desde" label="De" value={from} onChange={setFrom} months={months} />
        <MonthSelect
          id="hasta"
          label="A pesos de"
          value={to}
          onChange={setTo}
          months={months}
          first={{ value: TODAY, label: "Hoy (último dato)" }}
        />
      </div>

      {amount > 0 ? (
        <>
          <div
            role="status"
            className="rounded-xl border p-4 sm:p-5"
            style={{ background: "var(--color-accent-light)", borderColor: "var(--color-accent)" }}
          >
            <p className="text-sm" style={{ color: "var(--text-secondary)" }}>
              Por inflación, {formatARS(amount)} de {monthLabel(from)} equivalen a
            </p>
            <p
              className="mt-1 text-2xl font-extrabold tabular-nums tracking-tight sm:text-3xl"
              style={{ color: "var(--text-primary)" }}
            >
              {formatARS(byInflation)} {to === TODAY ? "de hoy" : ""}
            </p>
            {to !== TODAY && (
              <p className="text-sm" style={{ color: "var(--text-secondary)" }}>
                de {monthLabel(to)}
              </p>
            )}
            {forward && lost >= 0.05 && (
              <p className="mt-2 text-sm" style={{ color: "var(--text-secondary)" }}>
                Si guardaste esos pesos sin invertirlos, perdieron el {formatPercentUnsigned(lost)} de su poder
                de compra.
              </p>
            )}
          </div>

          <ul className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {dollars.map((dollar) => (
              <DollarCard
                key={dollar.key}
                series={dollar}
                amount={amount}
                from={from}
                to={to}
                byInflation={byInflation}
              />
            ))}
          </ul>
        </>
      ) : (
        <p role="status" className="py-8 text-center text-sm" style={{ color: "var(--text-muted)" }}>
          Escribí un monto para calcular.
        </p>
      )}
    </div>
  );
}
