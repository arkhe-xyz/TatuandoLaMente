export type DateRangePreset = "7d" | "15d" | "30d" | "all" | "custom";

export interface DateRangeValue {
  preset: DateRangePreset;
  from?: string;
  to?: string;
}

export interface ResolvedDateBounds {
  fromKey?: string;
  toKey?: string;
  fromMs?: number;
  toMs?: number;
}

const DAY_MS = 24 * 60 * 60 * 1000;

function formatDateKey(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function resolveDateBounds(value: DateRangeValue): ResolvedDateBounds {
  const now = new Date();
  const todayKey = formatDateKey(now);

  if (value.preset === "all") {
    return {};
  }

  if (value.preset === "custom") {
    const fromKey =
      value.from && /^\d{4}-\d{2}-\d{2}$/.test(value.from)
        ? value.from
        : undefined;
    const toKey =
      value.to && /^\d{4}-\d{2}-\d{2}$/.test(value.to) ? value.to : undefined;

    return {
      fromKey,
      toKey,
      fromMs: fromKey ? new Date(`${fromKey}T00:00:00.000Z`).getTime() : undefined,
      toMs: toKey ? new Date(`${toKey}T23:59:59.999Z`).getTime() : undefined,
    };
  }

  const daysMap: Record<"7d" | "15d" | "30d", number> = {
    "7d": 7,
    "15d": 15,
    "30d": 30,
  };
  const days = daysMap[value.preset];
  const start = new Date(now.getTime() - (days - 1) * DAY_MS);
  const fromKey = formatDateKey(start);

  return {
    fromKey,
    toKey: todayKey,
    fromMs: new Date(`${fromKey}T00:00:00.000Z`).getTime(),
    toMs: new Date(`${todayKey}T23:59:59.999Z`).getTime(),
  };
}

export function isIsoInDateBounds(
  iso: string,
  bounds: ResolvedDateBounds
): boolean {
  if (!bounds.fromMs && !bounds.toMs) return true;
  const ts = Date.parse(iso);
  if (Number.isNaN(ts)) return false;
  if (bounds.fromMs && ts < bounds.fromMs) return false;
  if (bounds.toMs && ts > bounds.toMs) return false;
  return true;
}
