#!/usr/bin/env bash
set -euo pipefail

BASE_URL=${1:-}
if [[ -z "$BASE_URL" ]]; then
  echo "Usage: $0 <backend_base_url>" >&2
  exit 2
fi

# Normalize URL (strip trailing slash)
BASE_URL=${BASE_URL%/}

rc=0

log() { echo "[smoke] $*"; }

assert_contains() {
  local url="$1"
  local substr="$2"
  local name="$3"
  log "$name: GET $url contains '$substr'"
  local body
  if ! body=$(curl -fsSL "$url"); then
    echo "FAIL: $name (curl error)" >&2
    rc=1
    return
  fi
  if echo "$body" | grep -qi -- "$substr"; then
    log "OK: $name"
  else
    echo "FAIL: $name (missing substring)" >&2
    rc=1
  fi
}

retries=12
sleep_s=5
for i in $(seq 1 $retries); do
  rc=0
  assert_contains "$BASE_URL/api/test" "RoboRally is running" "API test endpoint" || rc=1
  if [[ $rc -eq 0 ]]; then
    exit 0
  fi
  echo "[smoke] Attempt $i/$retries failed, retrying in ${sleep_s}s..."
  sleep "$sleep_s"
done

exit 1
