"use client";

import { FilterValidationBanner } from "@/components/layout/FilterValidationBanner";
import { ActivePeriodBanner } from "@/components/layout/ActivePeriodBanner";
import { EventFilters } from "@/features/filters/EventFilters";
import { useDashboardFilters } from "@/features/filters/useDashboardFilters";
import { EventsTable } from "@/features/events/EventsTable";
import { EventsPerDayChart } from "@/features/stats/EventsPerDayChart";
import { SummaryKpis } from "@/features/stats/SummaryKpis";

export function DashboardPageContent() {
  const {
    filters,
    statsQuery,
    chartGranularityCoarsened,
    ignoredParams,
    filterErrors,
    hasBlockingFilterErrors,
    filterKey,
    activePeriod,
  } = useDashboardFilters();

  return (
    <div className="space-y-6">
      <FilterValidationBanner
        ignoredParams={ignoredParams}
        filterErrors={filterErrors}
      />
      <ActivePeriodBanner
        from={activePeriod.from}
        to={activePeriod.to}
        granularity={activePeriod.granularity ?? "month"}
        coarsened={chartGranularityCoarsened}
      />
      <EventFilters />
      <SummaryKpis
        filters={filters}
        enabled={!hasBlockingFilterErrors}
      />
      <EventsPerDayChart
        query={statsQuery}
        enabled={!hasBlockingFilterErrors}
      />
      <EventsTable
        key={filterKey}
        filters={filters}
        enabled={!hasBlockingFilterErrors}
      />
    </div>
  );
}
