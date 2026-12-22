"use client";

import { isAmountInput } from "@/lib/formatters/amount";

interface AmountInputProps {
  id: string;
  label: string;
  value: string;
  onChange: (text: string) => void;
}

/** Text field for amounts in Argentine format; ignores invalid characters. */
export default function AmountInput({ id, label, value, onChange }: AmountInputProps) {
  return (
    <div className="flex-1">
      <label htmlFor={id} className="mb-1.5 block text-xs font-medium" style={{ color: "var(--text-muted)" }}>
        {label}
      </label>
      <input
        id={id}
        type="text"
        inputMode="decimal"
        autoComplete="off"
        value={value}
        onChange={(e) => {
          const text = e.target.value.replace(/[$\s]/g, "");
          if (isAmountInput(text)) onChange(text);
        }}
        className="h-12 w-full rounded-lg border px-3 text-lg font-bold tabular-nums"
        style={{ background: "var(--bg-primary)", borderColor: "var(--border-primary)", color: "var(--text-primary)" }}
      />
    </div>
  );
}
