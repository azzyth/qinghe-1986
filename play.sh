#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
PORT="${PORT:-8086}"
VER="0.9.3"
URL="http://127.0.0.1:${PORT}/index.html?v=${VER}"
echo "Starting The Scent of 1986 (Beta v${VER}) at ${URL}"

(sleep 1 && (command -v xdg-open >/dev/null && xdg-open "$URL" || command -v open >/dev/null && open "$URL" || true)) &

if command -v python3 >/dev/null 2>&1; then
  exec python3 -c "import http.server; H=type('H',(http.server.SimpleHTTPRequestHandler,),{'end_headers':lambda s:(s.send_header('Cache-Control','no-store, no-cache, must-revalidate'),s.send_header('Pragma','no-cache'),http.server.SimpleHTTPRequestHandler.end_headers(s))}); http.server.ThreadingHTTPServer(('127.0.0.1',int('${PORT}')),H).serve_forever()"
elif command -v python >/dev/null 2>&1; then
  exec python -c "import http.server; H=type('H',(http.server.SimpleHTTPRequestHandler,),{'end_headers':lambda s:(s.send_header('Cache-Control','no-store, no-cache, must-revalidate'),s.send_header('Pragma','no-cache'),http.server.SimpleHTTPRequestHandler.end_headers(s))}); http.server.ThreadingHTTPServer(('127.0.0.1',int('${PORT}')),H).serve_forever()"
else
  exec npx serve . -l "$PORT"
fi
