import type { StatsGranularity } from "./stats.js";

export const SEED_DATE_FROM = "2026-01-01";
export const SEED_DATE_TO = "2026-04-29";
export const DEFAULT_CHART_GRANULARITY = "month" satisfies StatsGranularity;
// Caps chart aggregation cost (web + API). Wider ranges auto-coarsen via resolveEffectiveChartGranularity.
export const MAX_CHART_BUCKETS = 90;
