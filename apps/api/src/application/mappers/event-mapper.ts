import { assetTypeSchema, type EventDto } from "@cryptonext/contracts";
import { AppError } from "../../domain/errors.js";
import type { EventRecord } from "../ports/event-query-port.js";

export function mapEventRecordToDto(record: EventRecord): EventDto {
  const assetType = assetTypeSchema.safeParse(record.assetType);
  if (!assetType.success) {
    throw new AppError(
      "INTERNAL_ERROR",
      `Invalid assetType stored for event ${record.id}`,
      500,
    );
  }

  return {
    id: record.id,
    assetId: record.assetId,
    assetType: assetType.data,
    algorithm: record.algorithm,
    severity: record.severity,
    sourceIp: record.sourceIp,
    observedAt: record.observedAt.toISOString(),
    eventType: record.eventType,
  };
}
