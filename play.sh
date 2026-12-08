#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
PORT="${PORT:-8086}"
URL="http://127.0.0.1:${PORT}/index.html"
echo "Starting The Scent of 1986 at ${URL}"

(sleep 1 && (command -v xdg-open >/dev/null && xdg-open "$URL" || command -v open >/dev/null && open "$URL" || true)) &

if command -v python3 >/dev/null 2>&1; then
  exec python3 -m http.server "$PORT" --bind 127.0.0.1
elif command -v python >/dev/null 2>&1; then
  exec python -m http.server "$PORT" --bind 127.0.0.1
else
  exec npx serve . -l "$PORT"
fi
