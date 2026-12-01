#!/usr/bin/env bash
# aq:update-s3 --yes: copy the bucket down to .s3-sync/ (the api reads it).
set -euo pipefail
cd "$(dirname "$0")/.."
if [ "${1:-}" != "--yes" ]; then
  read -r -p "Sync the bucket into .s3-sync/? [y/N] " a
  [ "$a" = y ] || exit 1
fi
mkdir -p .s3-sync
docker compose run --rm aws --endpoint-url http://s3:8333 s3 sync s3://rehearsal /sync
test -s .s3-sync/catalog.json || { echo "[update-s3] catalog.json did not arrive" >&2; exit 1; }
echo "[update-s3] synced: $(ls .s3-sync | tr '\n' ' ')"
