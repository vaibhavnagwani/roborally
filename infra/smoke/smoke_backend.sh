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

assert_status() {
  local url="$1"
  local name="$2"
  log "$name: GET $url"
  local code
  code=$(curl -fsS -o /dev/null -w '%{http_code}\n' "$url" || true)
  if echo "$code" | grep -Eq '^(2|3|4)'; then
    log "OK ($code): $name"
  else
    echo "FAIL ($code): $name" >&2
    rc=1
  fi
}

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

# Checks
assert_contains "$BASE_URL/api/test" "RoboRally is running" "API test endpoint"
assert_status "$BASE_URL/" "Backend root responds"

exit $rc
