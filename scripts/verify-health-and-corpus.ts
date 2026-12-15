import assert from 'node:assert/strict'
import { GET as checkLive } from '../src/app/api/health/route'
import { GET as checkReady } from '../src/app/api/ready/route'
import { corpusHasCompletePairs } from '../src/lib/corpus-integrity'
import { buildGofaKnowledgeCorpus } from '../src/lib/rag'
import { NextRequest } from 'next/server'
import { demoStorageEnabled, hostedDemoEnabled, sampleInput, storageUri } from '../src/lib/demo-storage'
import { POST as inquire } from '../src/app/api/businesses/inquire/route'
import { POST as book } from '../src/app/api/guides/book/route'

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
    const selection = { demo: true, partySize: 2, preferredLocale: 'am' }
    const inquiry = { ...selection, businessSlug: 'sample-sawla-gateway-hotel' }
    const guide = { ...selection, requestedLanguages: ['amharic'], serviceType: 'highland_heritage_guide',
      targetRouteOrDestinationSlug: 'custom-gofa-circuit', durationDays: 2 }
    for (const [kind, data, post] of [['inquiry', inquiry, inquire], ['guide', guide, book]] as const) {
      assert.deepEqual(sampleInput({ ...data, message: 'no free text' }, kind), null)
      assert.deepEqual(sampleInput({ ...data, demo: false }, kind), null)
      const sample = sampleInput(data, kind) as { visitorEmail: string }
      assert.equal(sample.visitorEmail, 'demo@example.invalid')
      const response = await post(new NextRequest('http://127.0.0.1/', {
        method: 'POST', body: JSON.stringify({ ...data, visitorEmail: 'reject@example.invalid' }),
      }))
      assert.equal(response.status, 400)
      assert.equal('referenceCode' in await response.json(), false)
    }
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
    for (const post of [inquire, book]) {
      const request = new NextRequest('http://127.0.0.1/', { method: 'POST', body: '{}' })
      const response = await post(request)
      assert.equal(request.bodyUsed, false)
      assert.equal(response.status, 503)
      const body = await response.json()
      assert.deepEqual(Object.keys(body).sort(), ['code', 'error', 'ok'])
      assert.equal(body.ok, false)
      assert.equal(body.code, 'STORAGE_UNAVAILABLE')
      assert.match(body.error.en, post === inquire ? /cannot save your inquiry/ : /cannot save your guide request/)
      assert.match(body.error.am, /ጥያቄዎን/)
    }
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
