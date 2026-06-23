import { z } from "zod";
import { eventFiltersSchema } from "./filters.js";

export const eventSummaryQuerySchema = eventFiltersSchema;

export const eventSummaryResponseSchema = z.object({
  totalEvents: z.number().int().nonnegative(),
  criticalEvents: z.number().int().nonnegative(),
  uniqueAssets: z.number().int().nonnegative(),
  uniqueAlgorithms: z.number().int().nonnegative(),
});

export type EventSummaryQuery = z.infer<typeof eventSummaryQuerySchema>;
export type EventSummaryResponse = z.infer<typeof eventSummaryResponseSchema>;
