import type { EventsPerDayQuery, StatsGranularity } from "@cryptonext/contracts";
import {
  DEFAULT_CHART_GRANULARITY,
  MAX_CHART_BUCKETS,
  resolveEffectiveChartGranularity,
  SEED_DATE_FROM,
  SEED_DATE_TO,
} from "@cryptonext/contracts";
import { AppError } from "./errors.js";
import {
  formatStatsPeriod,
  normalizeEventFilters,
  startOfUtcDay,
  subtractUtcDays,
  subtractUtcMonths,
  subtractUtcYears,
} from "./date-range.js";

export { MAX_CHART_BUCKETS };

export const STATS_DEFAULT_SPANS = {
  day: 30,
  month: 12,
  year: 5,
} as const satisfies Record<StatsGranularity, number>;

export type ResolvedStatsQuery = {
  filters: EventsPerDayQuery;
  granularity: StatsGranularity;
};

function subtractBuckets(
  granularity: StatsGranularity,
  anchorTo: Date,
  span: number,
): Date {
  switch (granularity) {
    case "day":
      return subtractUtcDays(anchorTo, span - 1);
    case "month":
      return subtractUtcMonths(anchorTo, span - 1);
    case "year":
      return subtractUtcYears(anchorTo, span - 1);
  }
}

function parseDefaultDate(value: string): Date {
  return new Date(`${value}T00:00:00.000Z`);
}

export function resolveStatsQuery(query: EventsPerDayQuery): ResolvedStatsQuery {
  const granularity = query.granularity ?? DEFAULT_CHART_GRANULARITY;
  const defaultSpan = STATS_DEFAULT_SPANS[granularity];
  const anchorTo = query.to ?? parseDefaultDate(SEED_DATE_TO);
  const anchorFrom =
    query.from ?? subtractBuckets(granularity, anchorTo, defaultSpan);

  const normalized = normalizeEventFilters({
    ...query,
    from: anchorFrom,
    to: anchorTo,
  });

  if (!normalized.from || !normalized.to) {
    throw new AppError("VALIDATION_ERROR", "Invalid stats date range", 400);
  }

  if (startOfUtcDay(normalized.from) > startOfUtcDay(normalized.to)) {
    throw new AppError(
      "VALIDATION_ERROR",
      "`from` must be before or equal to `to`",
      400,
    );
  }

  const {
    granularity: effectiveGranularity,
    exceedsMaxBuckets,
  } = resolveEffectiveChartGranularity(
    normalized.from,
    normalized.to,
    granularity,
  );

  if (exceedsMaxBuckets) {
    throw new AppError(
      "VALIDATION_ERROR",
      `Period cannot exceed ${MAX_CHART_BUCKETS} buckets with ${granularity} granularity`,
      400,
    );
  }

  return {
    granularity: effectiveGranularity,
    filters: {
      ...query,
      from: normalized.from,
      to: normalized.to,
      granularity: effectiveGranularity,
    },
  };
}

export function resolveStatsResponseRange(
  filters: EventsPerDayQuery,
  granularity: StatsGranularity,
  data: Array<{ period: string }>,
): { from: string; to: string } {
  if (filters.from && filters.to) {
    return {
      from: formatStatsPeriod(filters.from, granularity),
      to: formatStatsPeriod(filters.to, granularity),
    };
  }

  if (data.length === 0) {
    return {
      from: SEED_DATE_FROM,
      to: SEED_DATE_TO,
    };
  }

  return {
    from: data[0]?.period ?? "",
    to: data.at(-1)?.period ?? "",
  };
}
