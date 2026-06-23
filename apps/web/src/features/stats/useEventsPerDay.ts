"use client";

import { useQuery } from "@tanstack/react-query";
import type { EventsPerDayQuery } from "@cryptonext/contracts";
import { apiClient } from "@/lib/api-client";
import { queryKeys } from "@/lib/query-keys";

export function useEventsPerDay(query: EventsPerDayQuery, enabled = true) {
  return useQuery({
    queryKey: queryKeys.eventsPerDay(query),
    queryFn: () => apiClient.getEventsPerDay(query),
    enabled,
  });
}
