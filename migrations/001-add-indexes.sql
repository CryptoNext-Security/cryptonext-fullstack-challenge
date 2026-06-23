-- Listing without dimension filter: keyset sort matches ORDER BY "observedAt" DESC, id DESC
CREATE INDEX IF NOT EXISTS idx_events_observed_at_id
  ON events ("observedAt" DESC, id DESC);

-- Dashboard filter: assetType + date range + pagination
CREATE INDEX IF NOT EXISTS idx_events_asset_type_observed
  ON events ("assetType", "observedAt" DESC, id DESC);

-- Dashboard filter: algorithm + date range + pagination
CREATE INDEX IF NOT EXISTS idx_events_algorithm_observed
  ON events (algorithm, "observedAt" DESC, id DESC);

-- Dashboard filter: severity + date range + pagination
CREATE INDEX IF NOT EXISTS idx_events_severity_observed
  ON events (severity, "observedAt" DESC, id DESC);
