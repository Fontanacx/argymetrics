"use client";

import { useState } from "react";
import type { WalletQuote } from "@/lib/types";
import ToggleGroup from "@/app/components/ui/ToggleGroup";
import WalletRanking from "./WalletRanking";

export type DollarType = "oficial" | "mep" | "usdt";

const TYPES: { value: DollarType; label: string; note: string }[] = [
  {
    value: "oficial",
    label: "Oficial",
    note: "Se compra desde el home banking o la app con una cuenta en pesos y otra en dólares a tu nombre.",
  },
  {
    value: "mep",
    label: "MEP",
    note: "Se compra a través de bonos, por eso puede tardar en acreditarse. Algunas entidades cobran una comisión aparte.",
  },
  {
    value: "usdt",
    label: "USDT",
    note: "Es una criptomoneda que sigue al dólar, no son dólares billete. El precio ya incluye la comisión.",
  },
];

/** Dollar type selector on top of the ranking of its banks and wallets. */
export default function DollarRanking({ quotes }: { quotes: Record<DollarType, WalletQuote[]> }) {
  const available = TYPES.filter(({ value }) => quotes[value].length > 0);
  const [type, setType] = useState<DollarType>(available[0].value);
  const selected = TYPES.find(({ value }) => value === type) ?? TYPES[0];

  return (
    <div className="flex flex-col gap-4">
      <div
        className="flex flex-col gap-3 rounded-xl border p-4 sm:p-5"
        style={{ background: "var(--bg-card)", borderColor: "var(--border-primary)", boxShadow: "var(--shadow-card)" }}
      >
        <ToggleGroup label="Tipo de dólar" value={type} onChange={setType} options={available} />
        <p className="text-sm" style={{ color: "var(--text-secondary)" }}>
          {selected.note}
        </p>
      </div>
      <WalletRanking wallets={quotes[type]} isCrypto={type === "usdt"} />
    </div>
  );
}
