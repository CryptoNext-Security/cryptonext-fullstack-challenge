import { z } from "zod";
import {
  algorithmSchema,
  assetTypeSchema,
  severitySchema,
} from "./enums.js";

export const eventFiltersSchema = z
  .object({
    assetType: assetTypeSchema.optional(),
    algorithm: algorithmSchema.optional(),
    severity: severitySchema.optional(),
    from: z.coerce.date().optional(),
    to: z.coerce.date().optional(),
  })
  .superRefine((value, ctx) => {
    if (value.from && value.to) {
      const fromDay = value.from.toISOString().slice(0, 10);
      const toDay = value.to.toISOString().slice(0, 10);

      if (fromDay > toDay) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "`from` must be before or equal to `to`",
          path: ["from"],
        });
      }
    }
  });

export type EventFilters = z.infer<typeof eventFiltersSchema>;
