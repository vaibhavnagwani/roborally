#!/usr/bin/env bash
set -euo pipefail

BASE_URL=${1:-}
if [[ -z "$BASE_URL" ]]; then
  echo "Usage: $0 <frontend_base_url>" >&2
  exit 2
fi

BASE_URL=${BASE_URL%/}

retries=12
sleep_s=5

echo "[smoke] Checking frontend at $BASE_URL (retries=$retries, sleep=${sleep_s}s)"
for i in $(seq 1 $retries); do
  status=$(curl -fsS -o /tmp/index.html -w '%{http_code}\n' "$BASE_URL/" || true)
  if echo "$status" | grep -Eq '^(2|3)'; then
    if grep -qi "Robo Rally" /tmp/index.html; then
      echo "[smoke] Frontend healthy (status=$status)"
      exit 0
    fi
  fi
  echo "[smoke] Attempt $i/$retries failed (status=${status:-err}), retrying in ${sleep_s}s..."
  sleep "$sleep_s"
done

echo "[smoke] Frontend not healthy after $retries attempts" >&2
exit 1
