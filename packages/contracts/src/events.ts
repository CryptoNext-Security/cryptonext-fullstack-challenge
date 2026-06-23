import { z } from "zod";
import {
  algorithmSchema,
  assetTypeSchema,
  eventTypeSchema,
  severitySchema,
} from "./enums.js";
import { eventFiltersSchema } from "./filters.js";

export const eventDtoSchema = z.object({
  id: z.string().uuid(),
  assetId: z.string(),
  assetType: assetTypeSchema,
  algorithm: algorithmSchema.nullable(),
  severity: severitySchema.nullable(),
  sourceIp: z.string(),
  observedAt: z.string().datetime(),
  eventType: eventTypeSchema.nullable(),
});

export const listEventsQuerySchema = eventFiltersSchema.and(
  z.object({
    cursor: z.string().min(1).optional(),
    limit: z.coerce.number().int().min(1).max(100).default(20),
  }),
);

export const listEventsResponseSchema = z.object({
  items: z.array(eventDtoSchema),
  nextCursor: z.string().nullable(),
  hasNextPage: z.boolean(),
});

export type EventDto = z.infer<typeof eventDtoSchema>;
export type ListEventsQuery = z.infer<typeof listEventsQuerySchema>;
export type ListEventsResponse = z.infer<typeof listEventsResponseSchema>;
