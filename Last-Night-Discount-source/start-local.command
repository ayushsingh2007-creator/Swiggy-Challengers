#!/bin/zsh
set -e

PROJECT_DIR="$(cd -- "$(dirname -- "$0")" && pwd)"
cd "$PROJECT_DIR"

node server/dev.js &
SERVER_PID=$!
trap 'kill "$SERVER_PID" 2>/dev/null || true' EXIT INT TERM

for attempt in {1..30}; do
  if curl --fail --silent http://127.0.0.1:3001/api/health >/dev/null && curl --fail --silent http://127.0.0.1:5173/ >/dev/null; then
    open http://127.0.0.1:5173/
    wait "$SERVER_PID"
    exit $?
  fi
  sleep 1
done

echo "Last Night Discount did not become ready on ports 3001 and 5173."
exit 1
