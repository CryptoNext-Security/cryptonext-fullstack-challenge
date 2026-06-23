import type { EventFilters } from "@cryptonext/contracts";
import { toIsoDateString } from "@cryptonext/contracts";

export function startOfUtcDay(date: Date): Date {
  return new Date(
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()),
  );
}

export function endOfUtcDay(date: Date): Date {
  // Inclusive "to" date: events on the last day must not be excluded.
  // Without this, `to = 2026-04-29` would only match midnight, not the full day.
  return new Date(
    Date.UTC(
      date.getUTCFullYear(),
      date.getUTCMonth(),
      date.getUTCDate(),
      23,
      59,
      59,
      999,
    ),
  );
}

export function normalizeEventFilters(filters: EventFilters): EventFilters {
  return {
    ...filters,
    from: filters.from ? startOfUtcDay(filters.from) : undefined,
    to: filters.to ? endOfUtcDay(filters.to) : undefined,
  };
}

export function subtractUtcDays(date: Date, days: number): Date {
  const result = startOfUtcDay(date);
  result.setUTCDate(result.getUTCDate() - days);
  return result;
}

export function startOfUtcMonth(date: Date): Date {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), 1));
}

export function startOfUtcYear(date: Date): Date {
  return new Date(Date.UTC(date.getUTCFullYear(), 0, 1));
}

export function subtractUtcMonths(date: Date, months: number): Date {
  const result = startOfUtcMonth(date);
  result.setUTCMonth(result.getUTCMonth() - months);
  return result;
}

export function subtractUtcYears(date: Date, years: number): Date {
  const result = startOfUtcYear(date);
  result.setUTCFullYear(result.getUTCFullYear() - years);
  return result;
}

export function formatStatsPeriod(
  date: Date,
  granularity: "day" | "month" | "year",
): string {
  switch (granularity) {
    case "day":
      return toIsoDateString(date);
    case "month":
      return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}`;
    case "year":
      return String(date.getUTCFullYear());
  }
}
