import {
  DEFAULT_DASHBOARD_FROM,
  DEFAULT_DASHBOARD_GRANULARITY,
  DEFAULT_DASHBOARD_TO,
} from "./dashboard-defaults";

const FILTER_PARAM_KEYS = [
  "assetType",
  "algorithm",
  "severity",
  "from",
  "to",
  "granularity",
] as const;

type FilterParams = Partial<
  Record<(typeof FILTER_PARAM_KEYS)[number], string | null>
>;

function isActiveParam(
  key: (typeof FILTER_PARAM_KEYS)[number],
  value: string,
): boolean {
  if (key === "from" && value === DEFAULT_DASHBOARD_FROM) {
    return false;
  }

  if (key === "to" && value === DEFAULT_DASHBOARD_TO) {
    return false;
  }

  if (key === "granularity" && value === DEFAULT_DASHBOARD_GRANULARITY) {
    return false;
  }

  return true;
}

export function countActiveFilters(params: FilterParams): number {
  return FILTER_PARAM_KEYS.filter((key) => {
    const value = params[key];
    return Boolean(value) && isActiveParam(key, value!);
  }).length;
}
