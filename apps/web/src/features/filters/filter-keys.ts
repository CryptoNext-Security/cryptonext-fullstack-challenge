import type { EventFilters } from "@cryptonext/contracts";

export function buildFilterKey(filters: EventFilters): string {
  return [
    filters.assetType ?? "",
    filters.algorithm ?? "",
    filters.severity ?? "",
    filters.from?.toISOString() ?? "",
    filters.to?.toISOString() ?? "",
  ].join("|");
}
