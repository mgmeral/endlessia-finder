#!/usr/bin/env bash
# Stop the local Endlessia servers started with ./start.sh (macOS / Linux).
#
#   ./stop.sh           stops everything (Express + Vite and the local Worker)
#   ./stop.sh dev       only Express + Vite (ports 5173, 3001)
#   ./stop.sh worker    only the local Worker (port 8787)
set -uo pipefail
cd "$(dirname "$0")"

MODE="${1:-all}"
case "$MODE" in
  dev) MODES="dev" ;;
  worker) MODES="worker" ;;
  all) MODES="dev worker" ;;
  *) echo "Usage: ./stop.sh [dev|worker]"; exit 1 ;;
esac

# kill a process and everything it started (npm -> concurrently -> tsx / vite / wrangler)
kill_tree() {
  local pid=$1 child
  for child in $(pgrep -P "$pid" 2>/dev/null); do kill_tree "$child"; done
  kill "$pid" 2>/dev/null
}

stopped=0
for m in $MODES; do
  PIDFILE=".local/$m.pid"
  if [ -f "$PIDFILE" ]; then
    pid=$(cat "$PIDFILE")
    if kill -0 "$pid" 2>/dev/null; then kill_tree "$pid"; stopped=1; fi
    rm -f "$PIDFILE"
  fi
  # anything still listening on the mode's ports (e.g. started by hand with npm run dev)
  case "$m" in dev) PORTS="5173 3001" ;; worker) PORTS="8787" ;; esac
  for port in $PORTS; do
    pids=$(lsof -iTCP:"$port" -sTCP:LISTEN -t 2>/dev/null || true)
    if [ -n "$pids" ]; then kill $pids 2>/dev/null; stopped=1; fi
  done
done

sleep 1
if [ "$stopped" = 1 ]; then echo "Endlessia stopped ($MODE)."; else echo "Nothing was running ($MODE)."; fi
