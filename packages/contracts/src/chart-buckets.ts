import type { StatsGranularity } from "./stats.js";
import { MAX_CHART_BUCKETS } from "./seed-range.js";

function startOfUtcDay(date: Date): Date {
  return new Date(
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()),
  );
}

function startOfUtcMonth(date: Date): Date {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), 1));
}

function startOfUtcYear(date: Date): Date {
  return new Date(Date.UTC(date.getUTCFullYear(), 0, 1));
}

export function countUtcDaysBetween(from: Date, to: Date): number {
  const start = startOfUtcDay(from).getTime();
  const end = startOfUtcDay(to).getTime();
  return Math.floor((end - start) / 86_400_000) + 1;
}

export function countUtcMonthsBetween(from: Date, to: Date): number {
  const start = startOfUtcMonth(from);
  const end = startOfUtcMonth(to);
  return (
    (end.getUTCFullYear() - start.getUTCFullYear()) * 12 +
    (end.getUTCMonth() - start.getUTCMonth()) +
    1
  );
}

export function countUtcYearsBetween(from: Date, to: Date): number {
  const start = startOfUtcYear(from);
  const end = startOfUtcYear(to);
  return end.getUTCFullYear() - start.getUTCFullYear() + 1;
}

export function countChartBuckets(
  granularity: StatsGranularity,
  from: Date,
  to: Date,
): number {
  switch (granularity) {
    case "day":
      return countUtcDaysBetween(from, to);
    case "month":
      return countUtcMonthsBetween(from, to);
    case "year":
      return countUtcYearsBetween(from, to);
  }
}

export function resolveEffectiveChartGranularity(
  from: Date,
  to: Date,
  requested: StatsGranularity,
): {
  granularity: StatsGranularity;
  coarsened: boolean;
  exceedsMaxBuckets: boolean;
} {
  let granularity = requested;
  let coarsened = false;

  // day → month → year until the bucket count fits MAX_CHART_BUCKETS (shared with API validation).
  while (countChartBuckets(granularity, from, to) > MAX_CHART_BUCKETS) {
    if (granularity === "day") {
      granularity = "month";
      coarsened = true;
      continue;
    }

    if (granularity === "month") {
      granularity = "year";
      coarsened = true;
      continue;
    }

    return { granularity, coarsened, exceedsMaxBuckets: true };
  }

  return { granularity, coarsened, exceedsMaxBuckets: false };
}

export function toIsoDateString(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function isUtcDateRangeValid(from: Date, to: Date): boolean {
  return startOfUtcDay(from).getTime() <= startOfUtcDay(to).getTime();
}
