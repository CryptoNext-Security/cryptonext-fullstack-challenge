"use client";

import { useEffect } from "react";
import { useQueryStates } from "nuqs";
import type { EventFilters, EventsPerDayQuery } from "@cryptonext/contracts";
import { buildStatsChartQuery, parseGranularity } from "@/features/stats/stats-chart-query";
import { dashboardSearchParams } from "./filter-search-params";
import { resolveDashboardFilters } from "./filter-params";
import { buildFilterKey } from "./filter-keys";

export function useDashboardFilters(): {
  filters: EventFilters;
  statsQuery: EventsPerDayQuery;
  chartGranularityCoarsened: boolean;
  ignoredParams: string[];
  filterErrors: string[];
  hasBlockingFilterErrors: boolean;
  filterKey: string;
  activePeriod: {
    from: string;
    to: string;
    granularity: EventsPerDayQuery["granularity"];
  };
} {
  const [params, setParams] = useQueryStates(dashboardSearchParams, {
    history: "replace",
    shallow: false,
  });

  const resolved = resolveDashboardFilters({
    assetType: params.assetType,
    algorithm: params.algorithm,
    severity: params.severity,
    from: params.from,
    to: params.to,
    cursor: null,
  });

  const { granularity: requestedGranularity, ignored: granularityIgnored } =
    parseGranularity(params.granularity);

  const {
    query: statsQuery,
    ignoredParams: statsIgnoredParams,
    chartGranularityCoarsened,
    chartBucketError,
  } = buildStatsChartQuery(
    resolved.filters,
    requestedGranularity,
    granularityIgnored,
  );

  // Sync URL when the chart coarsens granularity (e.g. day → month on a long range).
  // useEffect is intentional: nuqs setParams must run after render, not during parse.
  useEffect(() => {
    if (
      chartGranularityCoarsened &&
      statsQuery.granularity &&
      params.granularity !== statsQuery.granularity
    ) {
      void setParams({ granularity: statsQuery.granularity });
    }
  }, [
    chartGranularityCoarsened,
    params.granularity,
    setParams,
    statsQuery.granularity,
  ]);

  const filterErrors = [
    ...resolved.filterErrors,
    ...(chartBucketError ? [chartBucketError] : []),
  ];
  const ignored = [
    ...new Set([...resolved.ignoredParams, ...statsIgnoredParams]),
  ];

  return {
    filters: resolved.filters,
    statsQuery,
    chartGranularityCoarsened,
    ignoredParams: ignored,
    filterErrors,
    hasBlockingFilterErrors: filterErrors.length > 0,
    filterKey: buildFilterKey(resolved.filters),
    activePeriod: {
      ...resolved.activePeriod,
      granularity: statsQuery.granularity ?? requestedGranularity,
    },
  };
}
