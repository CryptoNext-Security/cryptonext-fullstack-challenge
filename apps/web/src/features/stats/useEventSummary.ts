"use client";

import { useQuery } from "@tanstack/react-query";
import type { EventFilters } from "@cryptonext/contracts";
import { apiClient } from "@/lib/api-client";
import { queryKeys } from "@/lib/query-keys";

export function useEventSummary(filters: EventFilters, enabled = true) {
  return useQuery({
    queryKey: queryKeys.eventSummary(filters),
    queryFn: () => apiClient.getEventSummary(filters),
    enabled,
  });
}
