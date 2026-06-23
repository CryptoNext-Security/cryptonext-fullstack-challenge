import type { EventFilters, EventsPerDayQuery } from "@cryptonext/contracts";

export const queryKeys = {
  events: (filters: EventFilters, cursor?: string, limit?: number) =>
    ["events", filters, cursor, limit] as const,
  eventsPerDay: (query: EventsPerDayQuery) =>
    ["events-per-day", query] as const,
  eventSummary: (filters: EventFilters) =>
    ["event-summary", filters] as const,
};
