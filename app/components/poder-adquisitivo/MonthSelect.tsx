import { ChevronDown } from "lucide-react";
import { formatMonthYear } from "@/lib/formatters/date";

interface MonthSelectProps {
  id: string;
  label: string;
  value: string;
  onChange: (month: string) => void;
  /** `YYYY-MM`, newest first. */
  months: string[];
  /** Extra first option, such as "Hoy". */
  first?: { value: string; label: string };
}

/** Month picker grouped by year, as a native select. */
export default function MonthSelect({ id, label, value, onChange, months, first }: MonthSelectProps) {
  const years = [...new Set(months.map((month) => month.slice(0, 4)))];

  return (
    <div className="flex-1">
      <label htmlFor={id} className="mb-1.5 block text-xs font-medium" style={{ color: "var(--text-muted)" }}>
        {label}
      </label>
      <div className="relative">
        <select
          id={id}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="h-12 w-full cursor-pointer appearance-none rounded-lg border pl-3 pr-9 text-sm font-semibold"
          style={{ background: "var(--bg-primary)", borderColor: "var(--border-primary)", color: "var(--text-primary)" }}
        >
          {first && <option value={first.value}>{first.label}</option>}
          {years.map((year) => (
            <optgroup key={year} label={year}>
              {months
                .filter((month) => month.startsWith(year))
                .map((month) => (
                  <option key={month} value={month}>
                    {formatMonthYear(`${month}-01`)}
                  </option>
                ))}
            </optgroup>
          ))}
        </select>
        <ChevronDown
          aria-hidden="true"
          size={16}
          className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2"
          style={{ color: "var(--text-muted)" }}
        />
      </div>
    </div>
  );
}
