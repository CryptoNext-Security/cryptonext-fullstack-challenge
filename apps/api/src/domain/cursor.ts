import { z } from "zod";
import { AppError } from "./errors.js";

const cursorPayloadSchema = z.object({
  observedAt: z.string().datetime(),
  id: z.string().uuid(),
});

export type EventCursorPayload = z.infer<typeof cursorPayloadSchema>;

// Opaque cursor for keyset pagination — encodes the (observedAt, id) tuple from the last row.
export function encodeCursor(payload: EventCursorPayload): string {
  return Buffer.from(JSON.stringify(payload), "utf-8").toString("base64url");
}

export function decodeCursor(cursor: string): EventCursorPayload {
  try {
    const decoded = Buffer.from(cursor, "base64url").toString("utf-8");
    const parsed: unknown = JSON.parse(decoded);
    return cursorPayloadSchema.parse(parsed);
  } catch {
    throw new AppError("INVALID_CURSOR", "Invalid pagination cursor", 400);
  }
}
