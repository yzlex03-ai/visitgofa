#!/usr/bin/env bash
# Run only on a clean CI runner. Never take a database address or data directory as input.
set -euo pipefail
[[ ${CI:-} == true && $(postgres --version) == *" 18."* ]]
for file in .env .env.local .env.production .env.production.local; do
  if [[ -e "$file" ]]; then echo "Refusing to load $file in disposable CI"; exit 1; fi
done
unset S3_BUCKET S3_ENDPOINT S3_ACCESS_KEY_ID S3_SECRET_ACCESS_KEY CAL_DIY_BOOKING_WEBHOOK_URL
unset NEXT_PUBLIC_UMAMI_SCRIPT_URL NEXT_PUBLIC_UMAMI_WEBSITE_ID NEXT_PUBLIC_MAP_STYLE_URL PAYLOAD_DROP_DATABASE
export NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 PAYLOAD_SECRET=visitgofa-disposable-ci-secret
export NEXT_PUBLIC_SERVER_URL=http://127.0.0.1:3100
export DATABASE_URI=postgresql://postgres:ci-only@127.0.0.1:55432/visitgofa_ci
work=$(mktemp -d "${RUNNER_TEMP:?}/visitgofa-pg18.XXXXXXXX")
export PGDATA="$work/data"
cleanup() {
  local status=$?
  if [[ -e "$PGDATA/postmaster.pid" ]]; then pg_ctl -w -m fast stop || status=1; fi
  if (( status != 0 )); then tail -80 "$work/postgres.log" || true; fi
  rm -rf "$work"
  exit "$status"
}
trap cleanup EXIT

initdb --no-locale --encoding=UTF8 -U postgres --auth=scram-sha-256 --pwfile=<(echo ci-only)
cat >> "$PGDATA/postgresql.conf" <<'CONF'
listen_addresses = '127.0.0.1'
port = 55432
unix_socket_directories = ''
CONF
pg_ctl -w -l "$work/postgres.log" start
PGPASSWORD=ci-only createdb -h 127.0.0.1 -p 55432 -U postgres visitgofa_ci
psql "$DATABASE_URI" -X -v ON_ERROR_STOP=1 -f docker/init-db.sql
# Capture the bootstrap-only state before the first Payload migration.
[[ $(psql -XAt "$DATABASE_URI" -c 'SHOW data_directory') == "$PGDATA" ]]
pg_dump --format=custom --file="$work/before.dump" "$DATABASE_URI"
# Only the migration loader needs an ESM package scope. Leave the app manifest untouched.
(
  set -C
  echo '{"type":"module"}' > src/package.json
  trap 'rm -f src/package.json' EXIT
  node --import tsx scripts/ci/migrate.mjs
)
pnpm build
pg_ctl -w -m fast stop

# Keep the entire HTTP test (app, browser and database) on loopback. On Actions
# create an empty network namespace, then drop privileges before running any app code.
isolate=()
if [[ ${GITHUB_ACTIONS:-} == true ]]; then
  isolate=(sudo unshare --net bash -ec 'ip link set lo up; exec runuser -u "$1" -- "${@:2}"' -- "$(id -un)")
fi
"${isolate[@]}" env -i PATH="$PATH" HOME="$HOME" NODE_PATH="$RUNNER_TEMP/browser/node_modules" \
  NODE_ENV="$NODE_ENV" NEXT_TELEMETRY_DISABLED=1 PAYLOAD_SECRET="$PAYLOAD_SECRET" \
  NEXT_PUBLIC_SERVER_URL="$NEXT_PUBLIC_SERVER_URL" DATABASE_URI="$DATABASE_URI" PGDATA="$PGDATA" \
  bash -ec 'node scripts/ci/production-http.cjs && bash scripts/ci/check-restore.sh'
