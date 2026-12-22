"use client";

import { useState } from "react";
import type { DepositRate } from "@/lib/types";
import { parseAmountInput } from "@/lib/formatters/amount";
import { formatARS, formatPercentUnsigned, formatRate } from "@/lib/formatters/currency";
import { depositInterest } from "@/lib/utils/term-deposit";
import AmountInput from "@/app/components/ui/AmountInput";
import ToggleGroup from "@/app/components/ui/ToggleGroup";
import EntityLogo from "@/app/components/ui/EntityLogo";
import EntityName from "@/app/components/ui/EntityName";
import { getDepositLink } from "@/lib/constants/entity-links";

interface BankRatesProps {
  rates: DepositRate[];
  /** Current selling price of each dollar. */
  dollars: { label: string; venta: number }[];
  /** Latest monthly inflation, in %. */
  inflacion: { valor: number; mes: string } | null;
}

const CELL = "px-2.5 py-2.5 sm:px-4";

function Tile({ label, value, note }: { label: string; value: string; note: string }) {
  return (
    <li
      className="rounded-xl border p-4"
      style={{ background: "var(--bg-card)", borderColor: "var(--border-primary)", boxShadow: "var(--shadow-card)" }}
    >
      <p className="text-xs font-medium" style={{ color: "var(--text-muted)" }}>{label}</p>
      <p className="mt-1 text-lg font-bold tabular-nums" style={{ color: "var(--text-primary)" }}>{value}</p>
      <p className="mt-1 text-xs leading-relaxed" style={{ color: "var(--text-secondary)" }}>{note}</p>
    </li>
  );
}

/** Today's 30-day rates by bank and what the best one means for an amount. */
export default function BankRates({ rates, dollars, inflacion }: BankRatesProps) {
  const [text, setText] = useState("100.000");
  const [scope, setScope] = useState<"todos" | "noClientes">("todos");

  const amount = parseAmountInput(text);
  const banks = rates
    .flatMap(({ entidad, logo, tnaClientes, tnaNoClientes }) => {
      const tna = scope === "todos" ? Math.max(tnaClientes ?? 0, tnaNoClientes ?? 0) : tnaNoClientes;
      return tna ? [{ entidad, logo, tna }] : [];
    })
    .sort((a, b) => b.tna - a.tna);
  const best = banks[0];
  const monthlyRate = best ? depositInterest(100, best.tna) : 0;

  return (
    <div className="flex flex-col gap-5">
      <div
        className="flex flex-col gap-4 rounded-xl border p-4 sm:flex-row sm:p-5"
        style={{ background: "var(--bg-card)", borderColor: "var(--border-primary)", boxShadow: "var(--shadow-card)" }}
      >
        <AmountInput id="monto-banco" label="Monto en pesos" value={text} onChange={setText} />
        <ToggleGroup
          label="Bancos"
          value={scope}
          onChange={setScope}
          options={[
            { value: "todos", label: "Todos" },
            { value: "noClientes", label: "Sin ser cliente" },
          ]}
        />
      </div>

      {best && (
        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Tile
            label="Mejor tasa a 30 días"
            value={`${formatRate(monthlyRate)} en el mes`}
            note={`${best.entidad}, TNA ${formatRate(best.tna * 100)}.`}
          />
          {inflacion && (
            <Tile
              label="Última inflación mensual"
              value={formatPercentUnsigned(inflacion.valor)}
              note={`${inflacion.mes}. La de los próximos 30 días todavía no se conoce.`}
            />
          )}
          {dollars.map(({ label, venta }) => (
            <Tile
              key={label}
              label={`Equilibrio con el ${label}`}
              value={formatARS(venta * (1 + monthlyRate / 100))}
              note={`Si comprás hoy a ${formatARS(venta)} y en 30 días lo vendés a más de ese precio, rinde más el dólar.`}
            />
          ))}
        </ul>
      )}

      <div
        className="overflow-x-auto rounded-xl border"
        style={{ background: "var(--bg-card)", borderColor: "var(--border-primary)" }}
      >
        <table className="w-full text-xs tabular-nums sm:text-sm">
          <caption className="sr-only">Tasas de plazo fijo a 30 días, de mayor a menor</caption>
          <thead>
            <tr className="text-xs" style={{ color: "var(--text-muted)" }}>
              <th scope="col" className={`${CELL} text-left font-semibold`}>Entidad</th>
              <th scope="col" className={`${CELL} text-right font-semibold`}>TNA</th>
              <th scope="col" className={`${CELL} text-right font-semibold`}>Interés en 30 días</th>
            </tr>
          </thead>
          <tbody>
            {banks.map(({ entidad, logo, tna }) => (
              <tr key={entidad} className="border-t" style={{ borderColor: "var(--border-subtle)" }}>
                <th scope="row" className={`${CELL} text-left font-semibold`} style={{ color: "var(--text-primary)" }}>
                  <span className="flex items-center gap-2.5 sm:gap-3">
                    <EntityLogo logo={logo} entidad={entidad} />
                    <span>
                      <EntityName nombre={entidad} href={getDepositLink(entidad)} />
                    </span>
                  </span>
                </th>
                <td className={`${CELL} text-right`} style={{ color: "var(--text-primary)" }}>
                  {formatRate(tna * 100)}
                </td>
                <td className={`${CELL} whitespace-nowrap text-right font-bold`} style={{ color: "var(--text-primary)" }}>
                  {formatARS(depositInterest(amount, tna))}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
