"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import type { EventFilters } from "@cryptonext/contracts";
import { apiClient } from "@/lib/api-client";
import { queryKeys } from "@/lib/query-keys";

export function useEvents(
  filters: EventFilters,
  cursor?: string,
  enabled = true,
) {
  return useQuery({
    queryKey: queryKeys.events(filters, cursor, 20),
    queryFn: () =>
      apiClient.listEvents({
        ...filters,
        cursor,
        limit: 20,
      }),
    placeholderData: keepPreviousData,
    enabled,
  });
}
