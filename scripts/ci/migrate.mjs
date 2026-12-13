import assert from 'node:assert/strict'
import { getPayload } from 'payload'
import config from '../../src/payload.config.ts'
import { migrations } from '../../src/migrations/index.ts'

assert.equal(process.env.NODE_ENV, 'production')
assert.equal(process.env.DATABASE_URI, 'postgresql://postgres:ci-only@127.0.0.1:55432/visitgofa_ci')
const payload = await getPayload({ config })
try {
  assert.equal(payload.db.push, false)
  const db = payload.db.pool
  const { rows: [before] } = await db.query(`
    SELECT current_setting('data_directory') AS path, version() AS version,
           to_regclass('public.payload_migrations') AS ledger,
           to_regclass('public.business_inquiries') AS inquiries,
           to_regclass('public.guide_booking_requests') AS guides
  `)
  assert.equal(before.path, process.env.PGDATA)
  assert.match(before.version, /^PostgreSQL 18\./)
  assert.deepEqual([before.ledger, before.inquiries, before.guides], [null, null, null])
  assert.ok(migrations.length)
  for (let pass = 1; pass <= 2; pass++) {
    await payload.db.migrate({ migrations })
    const { rows } = await db.query('SELECT name, batch FROM payload_migrations ORDER BY id')
    assert.deepEqual(rows, migrations.map(({ name }) => ({ name, batch: '1' })))
  }

  const { rows } = await db.query(`
    SELECT extname, extversion FROM pg_extension
    WHERE extname IN ('postgis', 'pg_trgm', 'vector') ORDER BY extname
  `)
  assert.deepEqual(rows.map(row => row.extname), ['pg_trgm', 'postgis', 'vector'])
  const { rows: [checks] } = await db.query(`
    SELECT ST_SRID(ST_SetSRID(ST_Point(36.88, 6.29), 4326)) = 4326 AS spatial,
           similarity('Gofa', 'Gofa') = 1 AS trigrams,
           ('[1,2]'::vector <-> '[4,6]'::vector) = 5 AS distance,
           to_regclass('public.idx_gofa_knowledge_chunks_trgm') IS NOT NULL AND
           to_regclass('public.idx_gofa_knowledge_chunks_embedding_hnsw') IS NOT NULL AND
           to_regclass('public.idx_gofa_spatial_poi_cache_geom_gist') IS NOT NULL AS indexes
  `)
  assert.deepEqual(checks, { spatial: true, trigrams: true, distance: true, indexes: true })
  console.log(before.version, rows, 'schema push off, fresh migration and repeat apply passed')
} finally {
  await payload.destroy()
}
