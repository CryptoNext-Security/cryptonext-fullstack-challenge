CREATE TYPE algorithms AS ENUM ('RSA2048', 'RSA1024', 'ECDSA-P256', 'Ed25519', 'SHA1', '3DES');
CREATE TYPE severities AS ENUM ('info', 'warning', 'critical');
CREATE TYPE "eventTypes" AS ENUM ('observed', 'rotation', 'expiration-warning', 'error');

CREATE TABLE IF NOT EXISTS events (
    id UUID PRIMARY KEY DEFAULT uuidv7(),
    "assetId" TEXT NOT NULL,
    "assetType" TEXT NOT NULL,
    algorithm algorithms,
    severity severities,
    "sourceIp" TEXT NOT NULL,
    "observedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    "eventType" "eventTypes"
);