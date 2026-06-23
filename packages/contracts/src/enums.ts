import { z } from "zod";

export const algorithmSchema = z.enum([
  "RSA2048",
  "RSA1024",
  "ECDSA-P256",
  "Ed25519",
  "SHA1",
  "3DES",
]);

export const severitySchema = z.enum(["info", "warning", "critical"]);

export const eventTypeSchema = z.enum([
  "observed",
  "rotation",
  "expiration-warning",
  "error",
]);

export const assetTypeSchema = z.enum([
  "certificate",
  "ssh-key",
  "api-key",
]);

export type Algorithm = z.infer<typeof algorithmSchema>;
export type Severity = z.infer<typeof severitySchema>;
export type EventType = z.infer<typeof eventTypeSchema>;
export type AssetType = z.infer<typeof assetTypeSchema>;
