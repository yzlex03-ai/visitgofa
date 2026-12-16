import assert from 'node:assert/strict'
import { NextRequest } from 'next/server'
import { getPayload } from 'payload'

async function verify() {
  assert.equal(process.env.NODE_ENV, 'production')
  const databaseUri = process.env.DATABASE_URI
  assert.ok(databaseUri)
  const uri = new URL(databaseUri)
  assert.equal(uri.protocol, 'postgresql:')
  assert.equal(uri.hostname, '127.0.0.1')
  assert.equal(uri.pathname, '/visitgofa_ci')
  assert.equal(uri.username, 'postgres')
  assert.equal(uri.password, 'ci-only')
  assert.ok(uri.port)

  const { POST } = await import('../src/app/api/businesses/inquire/route')
  const businessSlug = 'sample-sawla-gateway-hotel'
  const submit = (preferredLocale: 'en' | 'am', visitorEmail: string) =>
    POST(new NextRequest('http://127.0.0.1/api/businesses/inquire', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        businessSlug, preferredLocale, visitorEmail,
        visitorName: preferredLocale === 'am' ? 'የሙከራ ስም' : 'Synthetic CI visitor',
        travelDateWindow: 'CI fixture only', partySize: 2,
        message: preferredLocale === 'am' ? 'ይህ የሙከራ ጥያቄ ብቻ ነው።' : 'Synthetic CI inquiry only.',
      }),
    }))

  async function assertUnavailable(response: Response) {
    assert.equal(response.status, 503)
    const body = await response.json()
    assert.equal(body.ok, false)
    assert.equal(body.code, 'STORAGE_UNAVAILABLE')
    assert.equal('referenceCode' in body, false)
    assert.equal('handoff' in body, false)
    assert.match(body.error.en, /save your inquiry/)
    assert.match(body.error.am, /ጥያቄዎን/)
  }

  delete process.env.DATABASE_URI
  try {
    await assertUnavailable(await submit('am', 'missing-storage@example.invalid'))
  } finally {
    process.env.DATABASE_URI = databaseUri
  }

  const { default: config } = await import('../src/payload.config')
  const payload = await getPayload({ config })
  try {
    for (const locale of ['en', 'am'] as const) {
      const visitorEmail = 'ci-' + locale + '@example.invalid'
      const response = await submit(locale, visitorEmail)
      assert.equal(response.status, 201)
      const receipt = await response.json()
      assert.equal(receipt.ok, true)
      assert.equal(receipt.storedInCms, true)
      assert.match(receipt.referenceCode, /^VG-INQ-/)
      assert.equal(JSON.stringify(receipt).includes(visitorEmail), false)
      assert.equal(receipt.handoff.whatsappUrl, null)
      assert.equal(receipt.handoff.telegramUrl, null)
      assert.equal(receipt.handoff.mailtoUrl, null)
      assert.equal(receipt.handoff.websiteUrl, null)

      const result = await payload.find({
        collection: 'business-inquiries',
        where: { referenceCode: { equals: receipt.referenceCode } },
        overrideAccess: true,
        limit: 2,
      })
      assert.equal(result.docs.length, 1)
      assert.equal(result.docs[0].businessSlug, businessSlug)
      assert.equal(result.docs[0].preferredLocale, locale)
      assert.equal(result.docs[0].visitorEmail, visitorEmail)
      assert.equal(result.docs[0].status, 'received')
    }

    const rejectedEmail = 'rejected@example.invalid'
    await assertUnavailable(await submit('en', rejectedEmail))
    const rejected = await payload.find({
      collection: 'business-inquiries',
      where: { visitorEmail: { equals: rejectedEmail } },
      overrideAccess: true,
      limit: 1,
    })
    assert.equal(rejected.docs.length, 0)
    console.log('Verified English and Amharic business inquiry receipts, missing storage and rejected database writes')
  } finally {
    await payload.destroy()
  }
}

verify().catch((error: unknown) => {
  console.error(error)
  process.exitCode = 1
})
