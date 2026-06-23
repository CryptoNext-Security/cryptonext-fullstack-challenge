import type { EventFilters } from "@cryptonext/contracts";
import {
  algorithmSchema,
  assetTypeSchema,
  eventFiltersSchema,
  SEED_DATE_FROM,
  SEED_DATE_TO,
  severitySchema,
  toIsoDateString,
} from "@cryptonext/contracts";

export type EventFilterParams = {
  assetType: string | null;
  algorithm: string | null;
  severity: string | null;
  from: string | null;
  to: string | null;
  cursor: string | null;
};

export type ResolvedDashboardFilters = {
  filters: EventFilters;
  ignoredParams: string[];
  filterErrors: string[];
  activePeriod: {
    from: string;
    to: string;
  };
};

function parseDateParam(value: string): Date | undefined {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return undefined;
  }

  const parsed = new Date(`${value}T00:00:00.000Z`);
  if (Number.isNaN(parsed.getTime())) {
    return undefined;
  }

  return parsed;
}

function resolveDateParam(
  value: string | null,
  paramName: "from" | "to",
  fallback: string,
  ignoredParams: string[],
): Date {
  if (!value) {
    return new Date(`${fallback}T00:00:00.000Z`);
  }

  const parsed = parseDateParam(value);
  if (parsed) {
    return parsed;
  }

  ignoredParams.push(paramName);
  return new Date(`${fallback}T00:00:00.000Z`);
}

export function resolveDashboardFilters(
  params: EventFilterParams,
): ResolvedDashboardFilters {
  const filters: EventFilters = {};
  const ignoredParams: string[] = [];
  const filterErrors: string[] = [];

  if (params.assetType) {
    const parsed = assetTypeSchema.safeParse(params.assetType);
    if (parsed.success) {
      filters.assetType = parsed.data;
    } else {
      ignoredParams.push("assetType");
    }
  }

  if (params.algorithm) {
    const parsed = algorithmSchema.safeParse(params.algorithm);
    if (parsed.success) {
      filters.algorithm = parsed.data;
    } else {
      ignoredParams.push("algorithm");
    }
  }

  if (params.severity) {
    const parsed = severitySchema.safeParse(params.severity);
    if (parsed.success) {
      filters.severity = parsed.data;
    } else {
      ignoredParams.push("severity");
    }
  }

  const from = resolveDateParam(
    params.from,
    "from",
    SEED_DATE_FROM,
    ignoredParams,
  );
  const to = resolveDateParam(params.to, "to", SEED_DATE_TO, ignoredParams);

  filters.from = from;
  filters.to = to;

  const dateValidation = eventFiltersSchema.safeParse({ from, to });
  if (!dateValidation.success) {
    for (const issue of dateValidation.error.issues) {
      filterErrors.push(issue.message);
    }
  }

  return {
    filters,
    ignoredParams,
    filterErrors,
    activePeriod: {
      from: toIsoDateString(from),
      to: toIsoDateString(to),
    },
  };
}
