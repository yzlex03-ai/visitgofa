import assert from 'node:assert/strict'
import { GET as checkLive } from '../src/app/api/health/route'
import { GET as checkReady } from '../src/app/api/ready/route'
import { corpusHasCompletePairs } from '../src/lib/corpus-integrity'
import { buildGofaKnowledgeCorpus } from '../src/lib/rag'
import { demoStorageEnabled, hostedDemoEnabled, storageUri } from '../src/lib/demo-storage'

async function verifyHostedDemo() {
  const before = { ...process.env }
  const host = 'ep-fixture.example.neon.tech'
  const prefix = 'postgresql://visitgofa_demo:' + 'fixture@'
  try {
    Object.assign(process.env, {
      VERCEL_ENV: 'preview', VISITGOFA_DEMO_HOST: host, PAYLOAD_SECRET: 'fixture',
      VISITGOFA_DEMO_DATABASE_URI: prefix + host + '/neondb?sslmode=verify-full',
    })
    assert.equal(demoStorageEnabled(), false)
    assert.equal(storageUri(), undefined)
    process.env.VERCEL_ENV = 'production'
    assert.equal(hostedDemoEnabled(), true)
    for (const uri of [host + '/wrong?sslmode=verify-full', host + '/neondb?sslmode=disable',
      'ep-unrelated.example.neon.tech/neondb?sslmode=verify-full', host + '/neondb?sslmode=verify-full&host=elsewhere']) {
      process.env.VISITGOFA_DEMO_DATABASE_URI = prefix + uri
      assert.equal(storageUri(), undefined)
      assert.equal(demoStorageEnabled(), false)
    }
    process.env.VISITGOFA_DEMO_DATABASE_URI = prefix + 'ep-fixture-pooler.example.neon.tech/neondb?sslmode=verify-full&channel_binding=require'
    assert.equal(demoStorageEnabled(), true)
    assert.equal(storageUri(), process.env.VISITGOFA_DEMO_DATABASE_URI)
  } finally {
    for (const key of ['VERCEL_ENV', 'VISITGOFA_DEMO_DATABASE_URI', 'PAYLOAD_SECRET', 'VISITGOFA_DEMO_HOST']) {
      if (before[key] === undefined) delete process.env[key]
      else process.env[key] = before[key]
    }
  }
}

async function verifyReadOnlyDemo(databaseUri: string) {
  const previous = process.env.VERCEL
  try {
    assert.equal(demoStorageEnabled(), true)
    process.env.DATABASE_URI = 'postgresql://synthetic.invalid/example'
    assert.equal(demoStorageEnabled(), false)
    process.env.DATABASE_URI = databaseUri
    process.env.VERCEL = '1'
    assert.equal(demoStorageEnabled(), false)
    assert.equal((await checkLive()).status, 200)
    assert.equal((await checkReady()).status, 503)
  } finally {
    process.env.DATABASE_URI = databaseUri
    if (previous === undefined) delete process.env.VERCEL
    else process.env.VERCEL = previous
  }
}

async function verify() {
  const databaseUri = process.env.DATABASE_URI
  assert.ok(databaseUri)
  const uri = new URL(databaseUri)
  assert.equal(uri.protocol, 'postgresql:')
  assert.equal(uri.hostname, '127.0.0.1')
  assert.equal(uri.pathname, '/visitgofa_ci')
  assert.equal(uri.username, 'postgres')
  assert.equal(uri.password, 'ci-only')
  assert.ok(uri.port)

  await verifyHostedDemo()
  await verifyReadOnlyDemo(databaseUri)
  const fixtureMissingTable = process.argv.includes('--missing-schema')
  const readiness = await checkReady()
  assert.equal(readiness.status, fixtureMissingTable ? 503 : 200)
  assert.equal(readiness.headers.get('cache-control'), 'no-store')
  assert.deepEqual(await readiness.json(), { status: fixtureMissingTable ? 'unavailable' : 'ready' })
  if (fixtureMissingTable) {
    assert.equal((await checkLive()).status, 200)
    console.log('Verified incomplete database schema is unready without failing liveness')
    return
  }

  try {
    for (const unavailable of [undefined, new URL('/visitgofa_missing_ci', uri).href]) {
      if (unavailable) process.env.DATABASE_URI = unavailable
      else delete process.env.DATABASE_URI
      assert.equal((await checkLive()).status, 200)
      const response = await checkReady()
      assert.equal(response.status, 503)
      assert.deepEqual(await response.json(), { status: 'unavailable' })
    }
  } finally {
    process.env.DATABASE_URI = databaseUri
  }

  assert.equal(corpusHasCompletePairs(buildGofaKnowledgeCorpus()), true)
  const pairs = Array.from({ length: 44 }, (_, i) =>
    (['en', 'am'] as const).map((locale) => ({
      entityType: 'practical_guide' as const,
      slug: 'synthetic-' + i,
      locale,
      contentText: locale === 'en' ? 'English test fixture' : 'የሙከራ ጽሑፍ',
    })),
  ).flat()
  assert.equal(pairs.length, 88)
  assert.equal(corpusHasCompletePairs(pairs), true)
  assert.equal(corpusHasCompletePairs(pairs.slice(1)), false)
  assert.equal(corpusHasCompletePairs([...pairs, pairs[0]]), false)
  assert.equal(corpusHasCompletePairs([{ ...pairs[0], contentText: '  ' }, ...pairs.slice(1)]), false)
  assert.equal(corpusHasCompletePairs([]), false)
  assert.equal((await checkLive()).status, 200)
  console.log('Verified healthy and unavailable readiness plus nonempty, unique bilingual corpus pairing')
}

verify().catch((error: unknown) => {
  console.error(error)
  process.exitCode = 1
})
