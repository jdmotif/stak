#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
umask 077
export PATH="/usr/lib/postgresql/15/bin:$PATH"
export PORT=3111
if [[ -n "${CODESPACE_NAME:-}" ]]; then
  export SITE_URL="https://${CODESPACE_NAME}-$PORT.${GITHUB_CODESPACES_PORT_FORWARDING_DOMAIN:-app.github.dev}"
fi

# Local to this private workspace. Keep the database in the ignored data directory.
state="$PWD/data/.workspace"
mkdir -p "$state" data
if [[ ! -s "$state/password" ]]; then
  node -p "require('crypto').randomBytes(32).toString('hex')" > "$state/password"
fi
export PGDATA="$state/pg"
if [[ ! -s "$PGDATA/PG_VERSION" ]]; then
  initdb -U stak --auth-host=scram-sha-256 --auth-local=scram-sha-256 --pwfile="$state/password"
fi
if ! pg_ctl status >/dev/null; then
  pg_ctl -l "$state/postgres.log" -o "-h 127.0.0.1 -k $state" -w start
fi
export DATABASE_URL="postgres://stak:$(cat "$state/password")@127.0.0.1:5432/postgres"
if ! curl -fsS "http://127.0.0.1:$PORT/api/health" >/dev/null 2>&1; then
  nohup node --watch server.mjs >"$state/server.log" 2>&1 </dev/null &
  for attempt in {1..45}; do
    if curl -fsS "http://127.0.0.1:$PORT/api/health" >/dev/null 2>&1; then break; fi
    sleep 1
  done
  curl -fsS "http://127.0.0.1:$PORT/api/health" >/dev/null || { tail "$state/server.log"; exit 1; }
fi
echo "Open STAK in a separate browser tab at ${SITE_URL:-http://127.0.0.1:3111}"
