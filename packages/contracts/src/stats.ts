import { z } from "zod";
import { eventFiltersSchema } from "./filters.js";

export const statsGranularitySchema = z.enum(["day", "month", "year"]);

export const eventsPerDayQuerySchema = eventFiltersSchema.and(
  z.object({
    granularity: statsGranularitySchema.default("month"),
  }),
);

export const eventsPerDayItemSchema = z.object({
  period: z.string().min(1),
  count: z.number().int().nonnegative(),
  info: z.number().int().nonnegative(),
  warning: z.number().int().nonnegative(),
  critical: z.number().int().nonnegative(),
});

export const eventsPerDayResponseSchema = z.object({
  granularity: statsGranularitySchema,
  data: z.array(eventsPerDayItemSchema),
  from: z.string().min(1),
  to: z.string().min(1),
});

export type StatsGranularity = z.infer<typeof statsGranularitySchema>;
export type EventsPerDayQuery = z.infer<typeof eventsPerDayQuerySchema>;
export type EventsPerDayItem = z.infer<typeof eventsPerDayItemSchema>;
export type EventsPerDayResponse = z.infer<typeof eventsPerDayResponseSchema>;
