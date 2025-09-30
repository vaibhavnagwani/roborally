#!/usr/bin/env bash
set -euo pipefail

BASE_URL=${1:-}
if [[ -z "$BASE_URL" ]]; then
  echo "Usage: $0 <frontend_base_url>" >&2
  exit 2
fi

BASE_URL=${BASE_URL%/}

echo "[smoke] GET $BASE_URL"
status=$(curl -fsS -o /tmp/index.html -w '%{http_code}\n' "$BASE_URL/")
if ! echo "$status" | grep -Eq '^(2|3)'; then
  echo "[smoke] Frontend not healthy, status=$status" >&2
  exit 1
fi

grep -qi "Robo Rally" /tmp/index.html || {
  echo "[smoke] Could not find expected text 'Robo Rally' on landing page" >&2
  exit 1
}

echo "[smoke] Frontend healthy"

