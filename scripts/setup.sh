#!/usr/bin/env bash
# aq:setup: bring up the local stack (MySQL 8.4 + an S3 stand-in), wait for
# MySQL, migrate, seed the bucket. Safe to run again.
set -euo pipefail
cd "$(dirname "$0")/.."
echo "[setup] docker compose up -d"
docker compose up -d mysql s3
echo "[setup] waiting for MySQL on 127.0.0.1:3306"
node scripts/wait-for-mysql.js
echo "[setup] migrating"
node scripts/migrate.js
echo "[setup] seeding the bucket"
s3() { docker compose run --rm aws --endpoint-url http://s3:8333 "$@"; }
for i in $(seq 1 30); do
  if s3 s3 ls >/dev/null 2>&1; then break; fi
  [ "$i" = 30 ] && { echo "[setup] the S3 stand-in never answered" >&2; exit 1; }
  sleep 2
done
s3 s3 mb s3://rehearsal >/dev/null 2>&1 || true
s3 s3 cp --recursive /fixtures/s3/ s3://rehearsal/
echo "[setup] done"
