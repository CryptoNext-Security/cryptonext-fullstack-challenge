import {
  pgEnum,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";

export const algorithmsEnum = pgEnum("algorithms", [
  "RSA2048",
  "RSA1024",
  "ECDSA-P256",
  "Ed25519",
  "SHA1",
  "3DES",
]);

export const severitiesEnum = pgEnum("severities", [
  "info",
  "warning",
  "critical",
]);

export const eventTypesEnum = pgEnum("eventTypes", [
  "observed",
  "rotation",
  "expiration-warning",
  "error",
]);

export const eventsTable = pgTable("events", {
  id: uuid("id").primaryKey(),
  assetId: text("assetId").notNull(),
  assetType: text("assetType").notNull(),
  algorithm: algorithmsEnum("algorithm"),
  severity: severitiesEnum("severity"),
  sourceIp: text("sourceIp").notNull(),
  observedAt: timestamp("observedAt", { withTimezone: true }).notNull(),
  eventType: eventTypesEnum("eventType"),
});

export type EventRow = typeof eventsTable.$inferSelect;
