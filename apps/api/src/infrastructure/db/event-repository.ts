import { and, asc, count, desc, sql } from "drizzle-orm";
import type { EventFilters } from "@cryptonext/contracts";
import type {
  EventQueryPort,
  EventRecord,
  EventsOverTimeRow,
  EventSummaryRow,
} from "../../application/ports/event-query-port.js";
import type { StatsGranularity } from "@cryptonext/contracts";
import { normalizeEventFilters } from "../../domain/date-range.js";
import type { Database } from "./client.js";
import {
  buildCursorCondition,
  buildEventWhereClause,
} from "./event-filters.js";
import { eventsTable } from "./schema.js";

const eventColumns = {
  id: eventsTable.id,
  assetId: eventsTable.assetId,
  assetType: eventsTable.assetType,
  algorithm: eventsTable.algorithm,
  severity: eventsTable.severity,
  sourceIp: eventsTable.sourceIp,
  observedAt: eventsTable.observedAt,
  eventType: eventsTable.eventType,
};

export class EventRepository implements EventQueryPort {
  constructor(private readonly db: Database) {}

  async findMany(
    filters: EventFilters,
    cursor: { observedAt: Date; id: string } | null,
    limit: number,
  ): Promise<EventRecord[]> {
    const normalizedFilters = normalizeEventFilters(filters);
    const whereClause = buildEventWhereClause(normalizedFilters);
    const cursorClause = cursor
      ? buildCursorCondition(cursor.observedAt, cursor.id)
      : undefined;

    const combinedWhere =
      whereClause && cursorClause
        ? and(whereClause, cursorClause)
        : (cursorClause ?? whereClause);

    return this.db
      .select(eventColumns)
      .from(eventsTable)
      .where(combinedWhere)
      .orderBy(desc(eventsTable.observedAt), desc(eventsTable.id))
      .limit(limit + 1); // +1 lets ListEventsUseCase detect hasNextPage without COUNT(*)
  }

  async countOverTime(
    filters: EventFilters,
    granularity: StatsGranularity,
  ): Promise<EventsOverTimeRow[]> {
    const normalizedFilters = normalizeEventFilters(filters);
    const whereClause = buildEventWhereClause(normalizedFilters);

    const periodExpression =
      granularity === "day"
        ? sql<string>`to_char(date_trunc('day', ${eventsTable.observedAt} AT TIME ZONE 'UTC'), 'YYYY-MM-DD')`
        : granularity === "month"
          ? sql<string>`to_char(date_trunc('month', ${eventsTable.observedAt} AT TIME ZONE 'UTC'), 'YYYY-MM')`
          : sql<string>`to_char(date_trunc('year', ${eventsTable.observedAt} AT TIME ZONE 'UTC'), 'YYYY')`;

    const groupExpression =
      granularity === "day"
        ? sql`date_trunc('day', ${eventsTable.observedAt} AT TIME ZONE 'UTC')`
        : granularity === "month"
          ? sql`date_trunc('month', ${eventsTable.observedAt} AT TIME ZONE 'UTC')`
          : sql`date_trunc('year', ${eventsTable.observedAt} AT TIME ZONE 'UTC')`;

    const query = this.db
      .select({
        period: periodExpression,
        count: count(),
        info: sql<number>`cast(count(*) filter (where ${eventsTable.severity} = 'info') as int)`,
        warning: sql<number>`cast(count(*) filter (where ${eventsTable.severity} = 'warning') as int)`,
        critical: sql<number>`cast(count(*) filter (where ${eventsTable.severity} = 'critical') as int)`,
      })
      .from(eventsTable)
      .groupBy(groupExpression)
      .orderBy(asc(groupExpression));

    if (whereClause) {
      return query.where(whereClause);
    }

    return query;
  }

  async getSummary(filters: EventFilters): Promise<EventSummaryRow> {
    const normalizedFilters = normalizeEventFilters(filters);
    const whereClause = buildEventWhereClause(normalizedFilters);

    const query = this.db
      .select({
        totalEvents: count(),
        criticalEvents: sql<number>`cast(count(*) filter (where ${eventsTable.severity} = 'critical') as int)`,
        uniqueAssets: sql<number>`cast(count(distinct ${eventsTable.assetId}) as int)`,
        uniqueAlgorithms: sql<number>`cast(count(distinct ${eventsTable.algorithm}) as int)`,
      })
      .from(eventsTable);

    const [row] = whereClause ? await query.where(whereClause) : await query;

    return {
      totalEvents: row?.totalEvents ?? 0,
      criticalEvents: row?.criticalEvents ?? 0,
      uniqueAssets: row?.uniqueAssets ?? 0,
      uniqueAlgorithms: row?.uniqueAlgorithms ?? 0,
    };
  }
}
