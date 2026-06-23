#!/bin/sh
set -e

echo "Applying database migrations..."
node apps/api/dist/infrastructure/db/migrate.js

echo "Starting API server..."
exec node apps/api/dist/presentation/server.js
