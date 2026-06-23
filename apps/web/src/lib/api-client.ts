import type {
  EventSummaryQuery,
  EventSummaryResponse,
  EventsPerDayQuery,
  EventsPerDayResponse,
  ListEventsQuery,
  ListEventsResponse,
} from "@cryptonext/contracts";
import {
  eventSummaryResponseSchema,
  eventsPerDayResponseSchema,
  listEventsResponseSchema,
} from "@cryptonext/contracts";

const API_BASE = "/api";

function buildQueryString(
  params: Record<string, string | number | undefined>,
): string {
  const searchParams = new URLSearchParams();

  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== "") {
      searchParams.set(key, String(value));
    }
  }

  const query = searchParams.toString();
  return query ? `?${query}` : "";
}

async function fetchJson<T>(
  path: string,
  schema: { parse: (data: unknown) => T },
): Promise<T> {
  const response = await fetch(path);

  if (!response.ok) {
    const errorBody = (await response.json().catch(() => null)) as {
      message?: string;
    } | null;
    throw new Error(errorBody?.message ?? `Request failed (${response.status})`);
  }

  const data: unknown = await response.json();
  return schema.parse(data);
}

export const apiClient = {
  listEvents(query: ListEventsQuery): Promise<ListEventsResponse> {
    return fetchJson(
      `${API_BASE}/events${buildQueryString({
        assetType: query.assetType,
        algorithm: query.algorithm,
        severity: query.severity,
        from: query.from?.toISOString(),
        to: query.to?.toISOString(),
        cursor: query.cursor,
        limit: query.limit,
      })}`,
      listEventsResponseSchema,
    );
  },

  getEventsPerDay(query: EventsPerDayQuery): Promise<EventsPerDayResponse> {
    return fetchJson(
      `${API_BASE}/stats/events-per-day${buildQueryString({
        assetType: query.assetType,
        algorithm: query.algorithm,
        severity: query.severity,
        from: query.from?.toISOString(),
        to: query.to?.toISOString(),
        granularity: query.granularity,
      })}`,
      eventsPerDayResponseSchema,
    );
  },

  getEventSummary(query: EventSummaryQuery): Promise<EventSummaryResponse> {
    return fetchJson(
      `${API_BASE}/stats/summary${buildQueryString({
        assetType: query.assetType,
        algorithm: query.algorithm,
        severity: query.severity,
        from: query.from?.toISOString(),
        to: query.to?.toISOString(),
      })}`,
      eventSummaryResponseSchema,
    );
  },
};
