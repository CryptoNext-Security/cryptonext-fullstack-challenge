"use client";

import { useState } from "react";
import { useQueryState } from "nuqs";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ErrorState } from "@/components/layout/ErrorState";
import type { EventDto, EventFilters } from "@cryptonext/contracts";
import { useEvents } from "./useEvents";
import { useEventSummary } from "@/features/stats/useEventSummary";
import { EventsTableSkeleton } from "./EventsTableSkeleton";
import { SeverityBadge } from "./SeverityBadge";
import { AlgorithmBadge } from "./AlgorithmBadge";
import { EventDetailSheet } from "./EventDetailSheet";

type EventsTableProps = {
  filters: EventFilters;
  enabled?: boolean;
};

const PAGE_SIZE = 20;

function EmptyEventsState() {
  return (
    <div className="rounded-lg border border-dashed border-zinc-200 bg-zinc-50 px-6 py-12 text-center">
      <p className="text-sm font-medium text-zinc-900">
        No events match the selected filters.
      </p>
      <p className="mt-2 text-sm text-zinc-600">
        Try broadening your search or clearing active filters.
      </p>
    </div>
  );
}

export function EventsTable({ filters, enabled = true }: EventsTableProps) {
  const [cursor, setCursor] = useQueryState("cursor");
  const [history, setHistory] = useState<string[]>([]);
  const [selectedEvent, setSelectedEvent] = useState<EventDto | null>(null);

  const { data, isLoading, isError, error, isFetching } = useEvents(
    filters,
    cursor ?? undefined,
    enabled,
  );
  const { data: summary } = useEventSummary(filters, enabled);

  const goNext = (): void => {
    if (!data?.nextCursor) {
      return;
    }

    if (cursor) {
      setHistory((current) => [...current, cursor]);
    }

    void setCursor(data.nextCursor);
  };

  const goPrevious = (): void => {
    const previousCursor = history.at(-1) ?? null;
    setHistory((current) => current.slice(0, -1));
    void setCursor(previousCursor);
  };

  const displayedCount = data?.items.length ?? 0;
  const totalMatching = summary?.totalEvents;

  return (
    <>
      <Card>
        <div className="mb-4 flex items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-zinc-900">Events</h2>
            <p className="text-sm text-zinc-600">
              Click a row to inspect full event details.
            </p>
          </div>
          <div className="flex gap-2">
            <Button
              variant="secondary"
              onClick={goPrevious}
              disabled={history.length === 0 || isFetching}
            >
              Previous
            </Button>
            <Button
              onClick={goNext}
              disabled={!data?.hasNextPage || isFetching}
            >
              Next
            </Button>
          </div>
        </div>

        {isLoading ? <EventsTableSkeleton /> : null}

        {isError ? (
          <ErrorState
            message={
              error instanceof Error ? error.message : "Unable to load events"
            }
          />
        ) : null}

        {data && data.items.length === 0 ? <EmptyEventsState /> : null}

        {data && data.items.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead className="border-b border-zinc-200 text-zinc-600">
                <tr>
                  <th className="px-3 py-2 font-medium">Observed at</th>
                  <th className="px-3 py-2 font-medium">Asset</th>
                  <th className="px-3 py-2 font-medium">Type</th>
                  <th className="px-3 py-2 font-medium">Algorithm</th>
                  <th className="px-3 py-2 font-medium">Severity</th>
                  <th className="px-3 py-2 font-medium">Event</th>
                  <th className="px-3 py-2 font-medium">Source IP</th>
                </tr>
              </thead>
              <tbody>
                {data.items.map((event) => (
                  <tr
                    key={event.id}
                    className="cursor-pointer border-b border-zinc-100 transition-colors hover:bg-zinc-50"
                    onClick={() => setSelectedEvent(event)}
                  >
                    <td className="px-3 py-2 whitespace-nowrap">
                      {new Date(event.observedAt).toLocaleString()}
                    </td>
                    <td className="max-w-[10rem] truncate px-3 py-2 font-mono text-xs">
                      {event.assetId}
                    </td>
                    <td className="px-3 py-2">{event.assetType}</td>
                    <td className="px-3 py-2">
                      <AlgorithmBadge algorithm={event.algorithm} />
                    </td>
                    <td className="px-3 py-2">
                      <SeverityBadge severity={event.severity} />
                    </td>
                    <td className="px-3 py-2">{event.eventType ?? "—"}</td>
                    <td className="px-3 py-2 font-mono text-xs">
                      {event.sourceIp}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}

        {data ? (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-zinc-100 pt-4 text-xs text-zinc-500">
            <p>
              Showing {displayedCount.toLocaleString("en-US")}
              {totalMatching !== undefined
                ? ` of ${totalMatching.toLocaleString("en-US")} matching events`
                : " events"}
            </p>
            <p>Pagination: cursor-based keyset ({PAGE_SIZE} per page)</p>
          </div>
        ) : null}
      </Card>

      <EventDetailSheet
        event={selectedEvent}
        onClose={() => setSelectedEvent(null)}
      />
    </>
  );
}
