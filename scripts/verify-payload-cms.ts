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
  let categoryID: number | string | undefined
  let mediaID: number | string | undefined
  const userIDs: Array<number | string> = []
  try {
    const createUser = async (
      role: 'admin' | 'editor' | 'business_owner',
    ) => {
      const user = await payload.create({
        collection: 'users',
        overrideAccess: true,
        data: {
          name: `Synthetic CI ${role}`,
          email: `payload-${role}@example.invalid`,
          password: 'ci-only-disposable-password',
          role,
        },
      })
      userIDs.push(user.id)
      return user
    }
    const admin = await createUser('admin')
    const editor = await createUser('editor')
    const businessOwner = await createUser('business_owner')

    const ownProfile = await payload.update({
      collection: 'users',
      id: businessOwner.id,
      overrideAccess: false,
      user: businessOwner,
      data: { name: 'Synthetic CI business owner profile' },
    })
    assert.equal(ownProfile.name, 'Synthetic CI business owner profile')
    try {
      await payload.update({
        collection: 'users',
        id: businessOwner.id,
        overrideAccess: false,
        user: businessOwner,
        data: { role: 'admin' },
      })
    } catch {
      // Payload versions may reject an update containing only a denied field.
    }
    const unchangedRole = await payload.findByID({
      collection: 'users',
      id: businessOwner.id,
      overrideAccess: true,
    })
    assert.equal(unchangedRole.role, 'business_owner')
    const visibleToBusinessOwner = await payload.find({
      collection: 'users',
      overrideAccess: false,
      user: businessOwner,
      limit: 10,
    })
    assert.deepEqual(visibleToBusinessOwner.docs.map(({ id }) => id), [businessOwner.id])
    await payload.update({
      collection: 'users',
      id: businessOwner.id,
      overrideAccess: false,
      user: admin,
      data: { role: 'editor' },
    })
    const restoredRole = await payload.update({
      collection: 'users',
      id: businessOwner.id,
      overrideAccess: false,
      user: admin,
      data: { role: 'business_owner' },
    })
    assert.equal(restoredRole.role, 'business_owner')
    console.log('Verified self-profile access without role escalation or cross-account reads')

    const slug = 'ci-bilingual-category'
    const en = 'CI test category'
    const am = 'የሙከራ ምድብ'
    await assert.rejects(() =>
      payload.create({
        collection: 'categories',
        overrideAccess: false,
        locale: 'en',
        data: {
          slug: 'ci-unauthenticated-category',
          group: 'attraction',
          title: en,
        },
      }),
    )
    await assert.rejects(() =>
      payload.create({
        collection: 'categories',
        overrideAccess: false,
        user: businessOwner,
        locale: 'en',
        data: {
          slug: 'ci-business-owner-category',
          group: 'attraction',
          title: en,
        },
      }),
    )
    const created = await payload.create({
      collection: 'categories',
      overrideAccess: false,
      user: editor,
      locale: 'en',
      data: { slug, group: 'attraction', title: en },
    })
    categoryID = created.id
    await assert.rejects(() =>
      payload.update({
        collection: 'categories',
        id: created.id,
        overrideAccess: false,
        user: businessOwner,
        locale: 'am',
        data: { title: am },
      }),
    )
    await payload.update({
      collection: 'categories',
      id: created.id,
      overrideAccess: false,
      user: editor,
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
    await assert.rejects(() =>
      payload.delete({
        collection: 'categories',
        id: created.id,
        overrideAccess: false,
        user: editor,
      }),
    )
    await payload.delete({
      collection: 'categories',
      id: created.id,
      overrideAccess: false,
      user: admin,
    })
    categoryID = undefined
    console.log('Verified public bilingual category reads and admin/editor-only write access')

    const source = await sharp({
      create: {
        width: 2200,
        height: 1300,
        channels: 3,
        background: { r: 25, g: 90, b: 70 },
      },
    }).png().toBuffer()

    const file = () => ({
      data: Buffer.from(source),
      mimetype: 'image/png',
      name: 'ci-sharp-source.png',
      size: source.length,
    })

    await assert.rejects(() =>
      payload.create({
        collection: 'media',
        overrideAccess: false,
        data: { alt: 'Unauthenticated synthetic image' },
        file: file(),
      }),
    )
    await assert.rejects(() =>
      payload.create({
        collection: 'media',
        overrideAccess: false,
        user: businessOwner,
        data: { alt: 'Business-owner synthetic image' },
        file: file(),
      }),
    )
    const media = await payload.create({
      collection: 'media',
      overrideAccess: false,
      user: editor,
      data: { alt: 'Synthetic CI image' },
      file: file(),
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
    const publicMedia = await payload.findByID({
      collection: 'media',
      id: media.id,
      overrideAccess: false,
    })
    assert.equal(publicMedia.id, media.id)
    await assert.rejects(() =>
      payload.update({
        collection: 'media',
        id: media.id,
        overrideAccess: false,
        user: businessOwner,
        data: { caption: 'Unauthorized update' },
      }),
    )
    await payload.update({
      collection: 'media',
      id: media.id,
      overrideAccess: false,
      user: editor,
      data: { caption: 'Synthetic CI media' },
    })
    await assert.rejects(() =>
      payload.delete({
        collection: 'media',
        id: media.id,
        overrideAccess: false,
        user: editor,
      }),
    )
    await payload.delete({
      collection: 'media',
      id: media.id,
      overrideAccess: false,
      user: admin,
    })
    mediaID = undefined
    console.log('Verified media derivatives and admin/editor-only write access')
  } finally {
    if (mediaID != null) {
      await payload.delete({ collection: 'media', id: mediaID })
    }
    if (categoryID != null) {
      await payload.delete({ collection: 'categories', id: categoryID })
    }
    for (const id of userIDs) {
      await payload.delete({ collection: 'users', id })
    }
    await payload.destroy()
  }
}

verify().catch((error: unknown) => {
  console.error(error)
  process.exitCode = 1
})
