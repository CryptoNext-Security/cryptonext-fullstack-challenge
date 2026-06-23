import type { EventFilters, EventsPerDayQuery } from "@cryptonext/contracts";
import {
  DEFAULT_CHART_GRANULARITY,
  MAX_CHART_BUCKETS,
  resolveEffectiveChartGranularity,
  statsGranularitySchema,
} from "@cryptonext/contracts";

export function parseGranularity(
  value: string | null,
): { granularity: EventsPerDayQuery["granularity"]; ignored: boolean } {
  if (!value) {
    return { granularity: DEFAULT_CHART_GRANULARITY, ignored: false };
  }

  const parsed = statsGranularitySchema.safeParse(value);
  if (parsed.success) {
    return { granularity: parsed.data, ignored: false };
  }

  return { granularity: DEFAULT_CHART_GRANULARITY, ignored: true };
}

export function buildStatsChartQuery(
  filters: EventFilters,
  requestedGranularity: EventsPerDayQuery["granularity"],
  granularityIgnored: boolean,
): {
  query: EventsPerDayQuery;
  ignoredParams: string[];
  chartGranularityCoarsened: boolean;
  chartBucketError: string | null;
} {
  const from = filters.from;
  const to = filters.to;

  if (!from || !to) {
    return {
      query: { ...filters, granularity: requestedGranularity },
      ignoredParams: granularityIgnored ? ["granularity"] : [],
      chartGranularityCoarsened: false,
      chartBucketError: "A valid date range is required for the chart",
    };
  }

  const {
    granularity,
    coarsened,
    exceedsMaxBuckets,
  } = resolveEffectiveChartGranularity(from, to, requestedGranularity);

  return {
    query: { ...filters, granularity },
    chartGranularityCoarsened: coarsened,
    chartBucketError: exceedsMaxBuckets
      ? `Period cannot exceed ${MAX_CHART_BUCKETS} buckets. Narrow the date range or use a coarser granularity.`
      : null,
    ignoredParams: granularityIgnored ? ["granularity"] : [],
  };
}
