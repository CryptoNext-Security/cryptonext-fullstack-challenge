import type {
  EventSummaryQuery,
  EventSummaryResponse,
  EventsPerDayQuery,
  EventsPerDayResponse,
  ListEventsQuery,
  ListEventsResponse,
} from "@cryptonext/contracts";
import { mapEventRecordToDto } from "./mappers/event-mapper.js";
import type { EventQueryPort } from "./ports/event-query-port.js";
import { decodeCursor, encodeCursor } from "../domain/cursor.js";
import {
  resolveStatsQuery,
  resolveStatsResponseRange,
} from "../domain/stats-date-range.js";

export class ListEventsUseCase {
  constructor(private readonly eventQuery: EventQueryPort) {}

  async execute(query: ListEventsQuery): Promise<ListEventsResponse> {
    const cursorPayload = query.cursor ? decodeCursor(query.cursor) : null;
    const cursor = cursorPayload
      ? {
          observedAt: new Date(cursorPayload.observedAt),
          id: cursorPayload.id,
        }
      : null;

    const rows = await this.eventQuery.findMany(query, cursor, query.limit);

    // Repository fetches limit+1 rows to detect a next page without COUNT(*).
    const hasNextPage = rows.length > query.limit;
    const pageRows = hasNextPage ? rows.slice(0, query.limit) : rows;
    const lastRow = pageRows.at(-1);

    return {
      items: pageRows.map(mapEventRecordToDto),
      nextCursor:
        hasNextPage && lastRow
          ? encodeCursor({
              observedAt: lastRow.observedAt.toISOString(),
              id: lastRow.id,
            })
          : null,
      hasNextPage,
    };
  }
}

export class GetEventsPerDayUseCase {
  constructor(private readonly eventQuery: EventQueryPort) {}

  async execute(query: EventsPerDayQuery): Promise<EventsPerDayResponse> {
    const { filters, granularity } = resolveStatsQuery(query);
    const data = await this.eventQuery.countOverTime(filters, granularity);
    const range = resolveStatsResponseRange(filters, granularity, data);

    return {
      granularity,
      data,
      from: range.from,
      to: range.to,
    };
  }
}

export class GetEventSummaryUseCase {
  constructor(private readonly eventQuery: EventQueryPort) {}

  async execute(filters: EventSummaryQuery): Promise<EventSummaryResponse> {
    return this.eventQuery.getSummary(filters);
  }
}
