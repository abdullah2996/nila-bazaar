#!/bin/sh
# Runs inside the backend container every time it starts.
set -e

echo "[entrypoint] 1/3 running database migrations"
node dist/database/migrate.js

if [ "${RUN_SEED:-true}" = "true" ]; then
  echo "[entrypoint] 2/3 adding demo data (tables that already have data are skipped)"
  node dist/database/seed.js
else
  echo "[entrypoint] 2/3 seed skipped (RUN_SEED=false)"
fi

echo "[entrypoint] 3/3 starting the API"
exec node dist/main.js
