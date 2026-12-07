"use client";

import type { DateRangePreset, DateRangeValue } from "@/lib/utils/dateRange";

const PRESETS: Array<{ id: DateRangePreset; label: string }> = [
  { id: "7d", label: "7 días" },
  { id: "15d", label: "15 días" },
  { id: "30d", label: "30 días" },
  { id: "all", label: "Histórico" },
  { id: "custom", label: "Personalizado" },
];

export function DateRangeFilter({
  value,
  onChange,
}: {
  value: DateRangeValue;
  onChange: (next: DateRangeValue) => void;
}) {
  return (
    <div className="flex flex-wrap items-center gap-4 border-b border-[var(--hairline-light)] pb-3">
      <div
        role="group"
        aria-label="Rango de fechas"
        className="flex flex-wrap items-center gap-4 text-xs"
      >
        {PRESETS.map((preset) => (
          <button
            key={preset.id}
            type="button"
            onClick={() =>
              onChange(
                preset.id === "custom"
                  ? {
                      preset: "custom",
                      from: value.from || new Date(Date.now() - 7 * 86400000).toISOString().slice(0, 10),
                      to: value.to || new Date().toISOString().slice(0, 10),
                    }
                  : { preset: preset.id }
              )
            }
            aria-pressed={value.preset === preset.id}
            className={`min-h-[36px] cursor-pointer border-b pb-0.5 transition-colors ${
              value.preset === preset.id
                ? "border-[var(--accent-gold)] font-semibold text-[var(--accent-gold)]"
                : "border-transparent text-[var(--ink-light-muted)] hover:text-[var(--ink-light)]"
            }`}
          >
            {preset.label}
          </button>
        ))}
      </div>

      {value.preset === "custom" ? (
        <div className="flex flex-wrap items-center gap-3 text-xs">
          <label className="flex items-center gap-2 text-[var(--ink-light-muted)]">
            <span>Desde</span>
            <input
              type="date"
              value={value.from ?? ""}
              onChange={(e) =>
                onChange({ ...value, preset: "custom", from: e.target.value })
              }
              className="field-input w-auto py-1 text-xs"
            />
          </label>
          <label className="flex items-center gap-2 text-[var(--ink-light-muted)]">
            <span>Hasta</span>
            <input
              type="date"
              value={value.to ?? ""}
              onChange={(e) =>
                onChange({ ...value, preset: "custom", to: e.target.value })
              }
              className="field-input w-auto py-1 text-xs"
            />
          </label>
        </div>
      ) : null}
    </div>
  );
}
