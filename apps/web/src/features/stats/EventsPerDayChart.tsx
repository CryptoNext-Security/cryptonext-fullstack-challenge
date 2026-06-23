"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Card } from "@/components/ui/Card";
import { ErrorState } from "@/components/layout/ErrorState";
import { Skeleton } from "@/components/ui/Skeleton";
import type { EventsPerDayQuery } from "@cryptonext/contracts";
import { granularityChartTitle } from "./granularity-options";
import { DEFAULT_DASHBOARD_GRANULARITY } from "@/features/filters/dashboard-defaults";
import { useEventsPerDay } from "./useEventsPerDay";

type EventsPerDayChartProps = {
  query: EventsPerDayQuery;
  enabled?: boolean;
};

const severityColors = {
  info: "#0ea5e9",
  warning: "#f59e0b",
  critical: "#ef4444",
} as const;

export function EventsPerDayChart({
  query,
  enabled = true,
}: EventsPerDayChartProps) {
  const { data, isLoading, isError, error } = useEventsPerDay(query, enabled);
  const chartTitle =
    granularityChartTitle[query.granularity ?? DEFAULT_DASHBOARD_GRANULARITY];

  return (
    <Card>
      <div className="mb-4 space-y-1">
        <h2 className="text-lg font-semibold text-zinc-900">{chartTitle}</h2>
        <p className="text-sm text-zinc-600">
          Spot critical spikes and compare severity distribution over time.
        </p>
        {data ? (
          <p className="text-xs text-zinc-500">
            Period: {data.from} → {data.to}
          </p>
        ) : null}
      </div>

      {isLoading ? (
        <div className="space-y-3">
          <Skeleton className="h-4 w-40" />
          <Skeleton className="h-72 w-full" />
        </div>
      ) : null}

      {isError ? (
        <ErrorState
          message={
            error instanceof Error
              ? error.message
              : "Unable to load chart data"
          }
        />
      ) : null}

      {data && data.data.length === 0 ? (
        <div className="rounded-lg border border-dashed border-zinc-200 bg-zinc-50 px-6 py-12 text-center">
          <p className="text-sm font-medium text-zinc-900">
            No events between {data.from} and {data.to}.
          </p>
          <p className="mt-2 text-sm text-zinc-600">
            Broaden the date range or switch to month/year granularity.
          </p>
        </div>
      ) : null}

      {data && data.data.length > 0 ? (
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data.data}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e4e4e7" />
              <XAxis dataKey="period" tick={{ fontSize: 12 }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
              <Tooltip />
              <Legend />
              <Bar
                dataKey="info"
                name="Info"
                stackId="severity"
                fill={severityColors.info}
              />
              <Bar
                dataKey="warning"
                name="Warning"
                stackId="severity"
                fill={severityColors.warning}
              />
              <Bar
                dataKey="critical"
                name="Critical"
                stackId="severity"
                fill={severityColors.critical}
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      ) : null}
    </Card>
  );
}
