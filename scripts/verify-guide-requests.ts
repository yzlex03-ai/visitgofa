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
  assert.equal(process.env.CAL_DIY_BOOKING_WEBHOOK_URL, undefined)

  const { GET, POST } = await import('../src/app/api/guides/book/route')
  const readiness = await (await GET()).json()
  assert.equal(readiness.integrationArchitectureDecision.calDiyWebhookConfigured, false)
  assert.equal(readiness.integrationArchitectureDecision.isInstantConfirmationEnabled, false)
  const submit = (preferredLocale: 'en' | 'am', visitorEmail: string, partySize = 2) =>
    POST(new NextRequest('http://127.0.0.1/api/guides/book', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        serviceType: 'highland_heritage_guide',
        targetRouteOrDestinationSlug: 'custom-gofa-circuit',
        requestedLanguages: [preferredLocale === 'am' ? 'amharic' : 'english'],
        visitorName: preferredLocale === 'am' ? 'የሙከራ ስም' : 'Synthetic CI visitor',
        visitorEmail, preferredLocale, partySize, durationDays: 2,
        targetStartDate: 'CI fixture only',
        specialRequirements: preferredLocale === 'am' ? 'ይህ የሙከራ ጥያቄ ብቻ ነው።' : 'Synthetic CI request only.',
      }),
    }))

  async function assertUnavailable(response: Response) {
    assert.equal(response.status, 503)
    const body = await response.json()
    assert.equal(body.ok, false)
    assert.equal(body.code, 'STORAGE_UNAVAILABLE')
    assert.equal('referenceCode' in body, false)
    assert.equal('requestSummary' in body, false)
    assert.match(body.error.en, /save your guide request/)
    assert.match(body.error.am, /ጥያቄዎን/)
  }

  delete process.env.DATABASE_URI
  try {
    await assertUnavailable(await submit('am', 'guide-missing-storage@example.invalid'))
  } finally {
    process.env.DATABASE_URI = databaseUri
  }

  const { default: config } = await import('../src/payload.config')
  const payload = await getPayload({ config })
  const auditFilter = { targetCollection: { equals: 'guide-booking-requests' } }
  try {
    for (const locale of ['en', 'am'] as const) {
      const visitorEmail = 'guide-ci-' + locale + '@example.invalid'
      const response = await submit(locale, visitorEmail)
      assert.equal(response.status, 201)
      const receipt = await response.json()
      assert.equal(receipt.ok, true)
      assert.equal(receipt.storedInCms, true)
      assert.equal(receipt.isConfirmedBooking, false)
      assert.equal(receipt.bookingStatus, 'unconfirmed_request')
      assert.match(receipt.referenceCode, /^VG-GBR-/)
      assert.match(receipt.disclaimer.en, /Nothing is sent/)
      assert.match(receipt.disclaimer.am, /አይላክም/)
      assert.equal(JSON.stringify(receipt).includes(visitorEmail), false)

      const [request, audit] = await Promise.all([
        payload.find({
          collection: 'guide-booking-requests',
          where: { referenceCode: { equals: receipt.referenceCode } },
          overrideAccess: true, limit: 2,
        }),
        payload.find({
          collection: 'audit-logs',
          where: { ...auditFilter, targetDocumentSlug: { equals: receipt.referenceCode } },
          overrideAccess: true, limit: 2,
        }),
      ])
      assert.equal(request.totalDocs, 1)
      assert.equal(request.docs[0].preferredLocale, locale)
      assert.equal(request.docs[0].visitorEmail, visitorEmail)
      assert.equal(request.docs[0].bookingStatus, 'unconfirmed_request')
      assert.equal(audit.totalDocs, 1)
      assert.equal(audit.docs[0].newStatus, 'unconfirmed_request')
    }

    const rejectedEmails = ['guide-write-rejected@example.invalid', 'guide-audit-rejected@example.invalid']
    await assertUnavailable(await submit('en', rejectedEmails[0]))
    // The disposable CHECK constraint rejects this audit, not the guide row.
    await assertUnavailable(await submit('am', rejectedEmails[1], 29))
    const [requests, audits] = await Promise.all([
      payload.find({
        collection: 'guide-booking-requests',
        overrideAccess: true, limit: 5,
      }),
      payload.find({
        collection: 'audit-logs', where: auditFilter,
        overrideAccess: true, limit: 5,
      }),
    ])
    assert.equal(requests.totalDocs, 2)
    assert.equal(audits.totalDocs, 2)
    assert.equal(requests.docs.some((doc) => rejectedEmails.includes(doc.visitorEmail)), false)
    console.log('Verified bilingual guide receipts and all-or-nothing request and audit writes')
  } finally {
    await payload.destroy()
  }
}

verify().catch((error: unknown) => {
  console.error(error)
  process.exitCode = 1
})
