interface ToggleGroupProps<T extends string> {
  label: string;
  value: T;
  onChange: (value: T) => void;
  options: { value: T; label: string }[];
}

/** Labelled segmented control with a single active option. */
export default function ToggleGroup<T extends string>({ label, value, onChange, options }: ToggleGroupProps<T>) {
  return (
    <div role="group" aria-label={label}>
      <p className="mb-1.5 text-xs font-medium" style={{ color: "var(--text-muted)" }}>
        {label}
      </p>
      <div className="flex gap-1 rounded-lg p-1" style={{ background: "var(--bg-primary)" }}>
        {options.map((option) => {
          const active = option.value === value;
          return (
            <button
              key={option.value}
              type="button"
              aria-pressed={active}
              onClick={() => onChange(option.value)}
              className="flex-1 whitespace-nowrap rounded-md px-3 py-2 text-sm font-semibold transition-colors"
              style={{
                background: active ? "var(--bg-card)" : "transparent",
                color: active ? "var(--text-primary)" : "var(--text-muted)",
                boxShadow: active ? "var(--shadow-card)" : "none",
              }}
            >
              {option.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
