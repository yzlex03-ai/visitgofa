#!/usr/bin/env bash
# Run in the HTTP test's network namespace, where the recovered cluster is listening.
set -euo pipefail
[[ "$DATABASE_URI" == postgresql://postgres:ci-only@127.0.0.1:55432/visitgofa_ci ]]
[[ "$PGDATA" =~ /visitgofa-pg18\.[[:alnum:]]+/data$ ]]
work=${PGDATA%/data}
# The server has exited. Restore both states into separate, empty databases.
# No in-place rollback, down migration or production connection is involved.
[[ $(psql -XAt "$DATABASE_URI" -c 'SHOW data_directory') == "$PGDATA" ]]
pg_dump --format=custom --file="$work/after.dump" "$DATABASE_URI"
for stage in before after; do
  target="visitgofa_restore_$stage"
  PGPASSWORD=ci-only createdb -h 127.0.0.1 -p 55432 -U postgres -T template0 "$target"
  restored="${DATABASE_URI%/*}/$target"
  pg_restore --exit-on-error --single-transaction --no-owner --no-acl \
    --dbname="$restored" "$work/$stage.dump"
  checks=$(psql -XAt -v ON_ERROR_STOP=1 "$restored" <<'SQL'
SELECT ST_SRID(ST_Point(36,6,4326))=4326 AND similarity('gofa','gofa')=1
  AND ('[1,2]'::vector <-> '[4,6]'::vector)=5
  AND to_regclass('idx_gofa_knowledge_chunks_embedding_hnsw') IS NOT NULL
  AND to_regclass('idx_gofa_spatial_poi_cache_geom_gist') IS NOT NULL
  AND to_regclass('idx_gofa_knowledge_chunks_trgm') IS NOT NULL;
SQL
)
  [[ "$checks" == t ]]
  if [[ "$stage" == before ]]; then
    [[ $(psql -XAt "$restored" -c "SELECT to_regclass('payload_migrations') IS NULL
      AND to_regclass('business_inquiries') IS NULL AND to_regclass('guide_booking_requests') IS NULL") == t ]]
    echo 'Rollback rehearsal passed on a fresh database with the bootstrap schema only'
  else
    # Visitors can no longer submit requests; the seeded sample request and its audit remain.
    for table in payload_migrations destinations destinations_locales \
        guide_booking_requests guide_booking_requests_requested_languages audit_logs; do
      sql="SELECT md5(jsonb_agg(to_jsonb(t) ORDER BY id)::text) FROM $table t"
      expected=$(psql -XAt -v ON_ERROR_STOP=1 "$DATABASE_URI" -c "$sql")
      actual=$(psql -XAt -v ON_ERROR_STOP=1 "$restored" -c "$sql")
      [[ -n "$expected" && "$expected" == "$actual" ]] || { echo "Restore mismatch for $table"; exit 1; }
    done
    echo 'Migrated restore passed, six nonempty tables matched including the seeded request and audits'
  fi
done
