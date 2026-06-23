import type { EventDto, EventFilters, StatsGranularity } from "@cryptonext/contracts";

export type EventRecord = {
  id: string;
  assetId: string;
  assetType: string;
  algorithm: EventDto["algorithm"];
  severity: EventDto["severity"];
  sourceIp: string;
  observedAt: Date;
  eventType: EventDto["eventType"];
};

export type EventsOverTimeRow = {
  period: string;
  count: number;
  info: number;
  warning: number;
  critical: number;
};

export type EventSummaryRow = {
  totalEvents: number;
  criticalEvents: number;
  uniqueAssets: number;
  uniqueAlgorithms: number;
};

export interface EventQueryPort {
  findMany(
    filters: EventFilters,
    cursor: { observedAt: Date; id: string } | null,
    limit: number,
  ): Promise<EventRecord[]>;

  countOverTime(
    filters: EventFilters,
    granularity: StatsGranularity,
  ): Promise<EventsOverTimeRow[]>;

  getSummary(filters: EventFilters): Promise<EventSummaryRow>;
}
