import assert from 'node:assert/strict'
import { getPayload } from 'payload'
import sharp from 'sharp'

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
  assert.equal((await config).sharp, sharp)
  const payload = await getPayload({ config })
  let mediaID: number | string | undefined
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

    const source = await sharp({
      create: {
        width: 2200,
        height: 1300,
        channels: 3,
        background: { r: 25, g: 90, b: 70 },
      },
    }).png().toBuffer()
    const media = await payload.create({
      collection: 'media',
      data: { alt: 'Synthetic CI image' },
      file: {
        data: source,
        mimetype: 'image/png',
        name: 'ci-sharp-source.png',
        size: source.length,
      },
    })
    mediaID = media.id
    assert.equal(media.width, 2200)
    assert.equal(media.height, 1300)
    for (const [name, width, height] of [
      ['thumbnail', 480, 320],
      ['card', 960, 640],
      ['hero', 1920, 1080],
    ] as const) {
      assert.equal(media.sizes?.[name]?.width, width)
      assert.equal(media.sizes?.[name]?.height, height)
      assert.match(
        media.sizes?.[name]?.filename ?? '',
        new RegExp(`-${width}x${height}\\.`),
      )
    }
    console.log('Verified three Payload image derivatives from one synthetic PNG')
  } finally {
    if (mediaID != null) {
      await payload.delete({ collection: 'media', id: mediaID })
    }
    await payload.destroy()
  }
}

verify().catch((error: unknown) => {
  console.error(error)
  process.exitCode = 1
})
