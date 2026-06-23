import type { EventFilters } from "@cryptonext/contracts";
import { and, eq, gte, lte, SQL, sql } from "drizzle-orm";
import { endOfUtcDay, startOfUtcDay } from "../../domain/date-range.js";
import { eventsTable } from "./schema.js";

export function buildEventWhereClause(
  filters: EventFilters,
): SQL | undefined {
  const conditions: SQL[] = [];

  if (filters.assetType) {
    conditions.push(eq(eventsTable.assetType, filters.assetType));
  }

  if (filters.algorithm) {
    conditions.push(eq(eventsTable.algorithm, filters.algorithm));
  }

  if (filters.severity) {
    conditions.push(eq(eventsTable.severity, filters.severity));
  }

  if (filters.from) {
    conditions.push(gte(eventsTable.observedAt, startOfUtcDay(filters.from)));
  }

  if (filters.to) {
    // Pair with endOfUtcDay so YYYY-MM-DD filters are inclusive on both ends.
    conditions.push(lte(eventsTable.observedAt, endOfUtcDay(filters.to)));
  }

  if (conditions.length === 0) {
    return undefined;
  }

  return and(...conditions);
}

export function buildCursorCondition(
  observedAt: Date,
  id: string,
): SQL {
  // Keyset pagination: same sort as ORDER BY observedAt DESC, id DESC.
  // `id` breaks ties when several events share the same timestamp.
  return sql`(${eventsTable.observedAt}, ${eventsTable.id}) < (${observedAt.toISOString()}::timestamptz, ${id}::uuid)`;
}
