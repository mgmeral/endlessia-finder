#!/usr/bin/env bash
# Start Endlessia locally in the background (macOS / Linux).
#
#   ./start.sh          Express + Vite (npm run dev)          -> http://localhost:5173
#   ./start.sh worker   Cloudflare Worker + local D1 (wrangler) -> http://localhost:8787
#
# Output goes to .local/<mode>.log; stop it with ./stop.sh
set -euo pipefail
cd "$(dirname "$0")"

MODE="${1:-dev}"
case "$MODE" in
  dev) CMD="npm run dev"; PORT=5173; ENVFILE=".env.development"; ENVEX=".env.development.example" ;;
  worker) CMD="npm run dev:worker"; PORT=8787; ENVFILE=".dev.vars"; ENVEX=".dev.vars.example" ;;
  *) echo "Usage: ./start.sh [dev|worker]"; exit 1 ;;
esac

mkdir -p .local
PIDFILE=".local/$MODE.pid"
LOG=".local/$MODE.log"

if [ -f "$PIDFILE" ] && kill -0 "$(cat "$PIDFILE")" 2>/dev/null; then
  echo "Endlessia ($MODE) is already running (pid $(cat "$PIDFILE")): http://localhost:$PORT"
  exit 0
fi
if lsof -iTCP:"$PORT" -sTCP:LISTEN -t >/dev/null 2>&1; then
  echo "Port $PORT is already in use. Run ./stop.sh first (or close the other server)."
  exit 1
fi

command -v npm >/dev/null || { echo "npm not found: install Node.js 20+ first."; exit 1; }
[ -d node_modules ] || { echo "Installing packages (first run)..."; npm install; }
if [ ! -f "$ENVFILE" ]; then
  cp "$ENVEX" "$ENVFILE"
  echo "Created $ENVFILE from $ENVEX - fill in the values (see project.md)."
fi

echo "Starting Endlessia ($MODE)... log: $LOG"
# nohup + own process: the server keeps running after this terminal closes
nohup $CMD >"$LOG" 2>&1 &
echo $! >"$PIDFILE"

for _ in $(seq 1 90); do
  if lsof -iTCP:"$PORT" -sTCP:LISTEN -t >/dev/null 2>&1; then
    echo "Ready: http://localhost:$PORT"
    exit 0
  fi
  if ! kill -0 "$(cat "$PIDFILE")" 2>/dev/null; then
    echo "It stopped while starting. Last lines of $LOG:"
    tail -n 20 "$LOG"
    rm -f "$PIDFILE"
    exit 1
  fi
  sleep 1
done
echo "Still starting (no answer on port $PORT yet). Follow the log: tail -f $LOG"
