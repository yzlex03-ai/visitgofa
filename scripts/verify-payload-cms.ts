import assert from 'node:assert/strict'
import { getPayload } from 'payload'

async function verify() {
  assert.equal(process.env.NODE_ENV, 'production')
  const uri = new URL(process.env.DATABASE_URI ?? '')
  assert.equal(uri.protocol, 'postgresql:')
  assert.equal(uri.hostname, '127.0.0.1')
  assert.equal(uri.pathname, '/visitgofa_ci')
  assert.equal(uri.username, 'postgres')
  assert.equal(uri.password, 'ci-only')
  assert.ok(uri.port)

  const { default: config } = await import('../src/payload.config')
  const payload = await getPayload({ config })
  try {
    const slug = 'ci-bilingual-category'
    const en = 'CI test category'
    const am = 'የሙከራ ምድብ'
    const created = await payload.create({
      collection: 'categories',
      locale: 'en',
      data: { slug, group: 'attraction', title: en },
    })
    await payload.update({
      collection: 'categories',
      id: created.id,
      locale: 'am',
      data: { title: am },
    })

    for (const [locale, title] of [['en', en], ['am', am]] as const) {
      const result = await payload.find({
        collection: 'categories',
        where: { slug: { equals: slug } },
        locale,
        fallbackLocale: false,
        overrideAccess: false,
        limit: 2,
      })
      assert.equal(result.docs.length, 1)
      assert.equal(result.docs[0].id, created.id)
      assert.equal(result.docs[0].title, title)
    }
    console.log('Verified both localized Payload category reads on migrated PostgreSQL')
  } finally {
    await payload.destroy()
  }
}

verify().catch((error: unknown) => {
  console.error(error)
  process.exitCode = 1
})
