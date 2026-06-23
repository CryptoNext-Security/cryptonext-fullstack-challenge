"use client";

import { Card } from "@/components/ui/Card";
import { Skeleton } from "@/components/ui/Skeleton";
import type { EventFilters } from "@cryptonext/contracts";
import { useEventSummary } from "./useEventSummary";

type SummaryKpisProps = {
  filters: EventFilters;
  enabled?: boolean;
};

const kpis = [
  {
    key: "totalEvents" as const,
    label: "Total events",
    description: "On the active period and filters",
  },
  {
    key: "criticalEvents" as const,
    label: "Critical events",
    description: "Require immediate attention",
  },
  {
    key: "uniqueAssets" as const,
    label: "Unique assets",
    description: "Distinct asset identifiers",
  },
  {
    key: "uniqueAlgorithms" as const,
    label: "Algorithms detected",
    description: "Distinct cryptographic algorithms",
  },
];

function formatCount(value: number): string {
  return value.toLocaleString("en-US");
}

export function SummaryKpis({ filters, enabled = true }: SummaryKpisProps) {
  const { data, isLoading, isError } = useEventSummary(filters, enabled);

  return (
    <section aria-label="Summary metrics" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {kpis.map((kpi) => (
        <Card key={kpi.key} className="space-y-2">
          <p className="text-sm font-medium text-zinc-600">{kpi.label}</p>
          {isLoading ? (
            <Skeleton className="h-9 w-24" />
          ) : (
            <p className="text-3xl font-semibold tracking-tight text-zinc-900">
              {isError || !data ? "—" : formatCount(data[kpi.key])}
            </p>
          )}
          <p className="text-xs text-zinc-500">{kpi.description}</p>
        </Card>
      ))}
    </section>
  );
}
