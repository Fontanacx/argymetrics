"use client";

import { useState } from "react";
import type { WalletQuote } from "@/lib/types";
import { formatARS, formatPercentUnsigned, formatUSDT } from "@/lib/formatters/currency";
import { formatTime } from "@/lib/formatters/date";
import { isAmountInput, parseAmountInput } from "@/lib/formatters/amount";
import { rankWallets, type AmountUnit, type WalletOperation } from "@/lib/utils/wallet-ranking";
import RankingTable from "./RankingTable";
import ToggleGroup from "./ToggleGroup";

const DEFAULT_AMOUNT: Record<AmountUnit, string> = { ars: "100.000", usdt: "100" };

const RESULT_LABEL: Record<WalletOperation, Record<AmountUnit, string>> = {
  comprar: { ars: "Recibís", usdt: "Pagás" },
  vender: { ars: "Necesitás", usdt: "Recibís" },
};

/** Amount form and wallets sorted from best to worst for that operation. */
export default function WalletRanking({ wallets }: { wallets: WalletQuote[] }) {
  const [operation, setOperation] = useState<WalletOperation>("comprar");
  const [unit, setUnit] = useState<AmountUnit>("ars");
  const [text, setText] = useState(DEFAULT_AMOUNT.ars);

  const amount = parseAmountInput(text);
  const ranking = rankWallets(wallets, operation, amount, unit);
  const best = ranking[0];
  const worst = ranking[ranking.length - 1];

  const formatAmount = unit === "ars" ? formatARS : formatUSDT;
  const formatResult = unit === "ars" ? formatUSDT : formatARS;
  const resultLabel = RESULT_LABEL[operation][unit];

  const changeUnit = (next: AmountUnit) => {
    setUnit(next);
    setText(DEFAULT_AMOUNT[next]);
  };

  const summary =
    operation === "comprar"
      ? unit === "ars"
        ? `Con ${formatAmount(amount)} comprás ${formatResult(best.result)}`
        : `Comprar ${formatAmount(amount)} te cuesta ${formatResult(best.result)}`
      : unit === "ars"
        ? `Para recibir ${formatAmount(amount)} vendés ${formatResult(best.result)}`
        : `Por ${formatAmount(amount)} recibís ${formatResult(best.result)}`;

  return (
    <div className="flex flex-col gap-5">
      <div
        className="flex flex-col gap-4 rounded-xl border p-4 sm:flex-row sm:items-end sm:p-5"
        style={{ background: "var(--bg-card)", borderColor: "var(--border-primary)", boxShadow: "var(--shadow-card)" }}
      >
        <ToggleGroup
          label="Quiero"
          value={operation}
          onChange={setOperation}
          options={[
            { value: "comprar", label: "Comprar USDT" },
            { value: "vender", label: "Vender USDT" },
          ]}
        />
        <div className="flex-1">
          <label htmlFor="monto" className="mb-1.5 block text-xs font-medium" style={{ color: "var(--text-muted)" }}>
            Monto
          </label>
          <input
            id="monto"
            type="text"
            inputMode="decimal"
            autoComplete="off"
            value={text}
            onChange={(e) => {
              const value = e.target.value.replace(/[$\s]/g, "");
              if (isAmountInput(value)) setText(value);
            }}
            className="w-full rounded-lg border px-3 py-2 text-lg font-bold tabular-nums"
            style={{ background: "var(--bg-primary)", borderColor: "var(--border-primary)", color: "var(--text-primary)" }}
          />
        </div>
        <ToggleGroup
          label="En"
          value={unit}
          onChange={changeUnit}
          options={[
            { value: "ars", label: "Pesos" },
            { value: "usdt", label: "USDT" },
          ]}
        />
      </div>

      {amount > 0 ? (
        <>
          <div
            role="status"
            className="rounded-xl border p-4 sm:p-5"
            style={{ background: "var(--color-positive-bg)", borderColor: "var(--color-positive)" }}
          >
            <p className="text-xs font-semibold" style={{ color: "var(--color-positive)" }}>
              Mejor opción: {best.wallet.nombre}
            </p>
            <p className="mt-1 text-lg font-bold" style={{ color: "var(--text-primary)" }}>
              {summary}
            </p>
            {worst !== best && (
              <p className="mt-1 text-sm" style={{ color: "var(--text-secondary)" }}>
                {formatResult(worst.loss)} de diferencia con la peor opción ({worst.wallet.nombre}).
              </p>
            )}
          </div>

          <RankingTable
            ranking={ranking}
            resultLabel={resultLabel}
            lossSuffix={resultLabel === "Recibís" ? "menos" : "más"}
            formatResult={formatResult}
            formatFee={formatPercentUnsigned}
          />
          <p className="text-right text-xs" style={{ color: "var(--text-muted)" }}>
            Actualizado a las {formatTime(best.wallet.fechaActualizacion)}
          </p>
        </>
      ) : (
        <p role="status" className="py-8 text-center text-sm" style={{ color: "var(--text-muted)" }}>
          Escribí un monto para ver el ranking.
        </p>
      )}
    </div>
  );
}
