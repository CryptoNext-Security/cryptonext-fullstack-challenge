import type { StatsGranularity } from "@cryptonext/contracts";
import {
  DEFAULT_CHART_GRANULARITY,
  MAX_CHART_BUCKETS,
  SEED_DATE_FROM,
  SEED_DATE_TO,
} from "@cryptonext/contracts";

export const DEFAULT_DASHBOARD_FROM = SEED_DATE_FROM;
export const DEFAULT_DASHBOARD_TO = SEED_DATE_TO;
export const DEFAULT_DASHBOARD_GRANULARITY: StatsGranularity =
  DEFAULT_CHART_GRANULARITY;

export { MAX_CHART_BUCKETS };
