import { storageUri, hostedDemoEnabled } from './lib/demo-storage'
import path from 'path'
import { fileURLToPath } from 'url'
import { buildConfig } from 'payload'
import { postgresAdapter } from '@payloadcms/db-postgres'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { seoPlugin } from '@payloadcms/plugin-seo'
import { s3Storage } from '@payloadcms/storage-s3'
import sharp from 'sharp'

import { Users } from './collections/Users'
import { Media } from './collections/Media'
import { Categories } from './collections/Categories'
import { Destinations } from './collections/Destinations'
import { Stories } from './collections/Stories'
import { Events } from './collections/Events'
import { Businesses } from './collections/Businesses'
import { BusinessInquiries } from './collections/BusinessInquiries'
import { Itineraries } from './collections/Itineraries'
import { PracticalGuides } from './collections/PracticalGuides'
import { GuideBookingRequests } from './collections/GuideBookingRequests'
import { AuditLogs } from './collections/AuditLogs'

// A missing secret must never fall back to a value that anyone can read in this
// public repository. Only a developer's own machine gets a throwaway default.
function payloadSecret(): string {
  const secret = process.env.PAYLOAD_SECRET?.trim()
  if (secret) return secret
  if (process.env.NODE_ENV === 'production' || process.env.VERCEL) {
    throw new Error('PAYLOAD_SECRET is not set. Set it in the hosting environment before building or serving VisitGofa.')
  }
  return 'visitgofa-local-development-only'
}

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

const s3Enabled = Boolean(
  process.env.S3_BUCKET &&
    process.env.S3_ACCESS_KEY_ID &&
    process.env.S3_SECRET_ACCESS_KEY &&
    process.env.S3_ENDPOINT,
)

export default buildConfig({
  admin: {
    user: Users.slug,
    meta: {
      titleSuffix: '— VisitGofa CMS',
    },
  },
  collections: [
    Users,
    Media,
    Categories,
    Destinations,
    Stories,
    Events,
    Businesses,
    BusinessInquiries,
    Itineraries,
    PracticalGuides,
    GuideBookingRequests,
    AuditLogs,
  ],
  editor: lexicalEditor(),
  sharp,
  secret: payloadSecret(),
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  db: postgresAdapter({
    push: process.env.NODE_ENV !== 'production',
    pool: {
      connectionString: storageUri() || '',
      ...(hostedDemoEnabled() ? { max: 2, connectionTimeoutMillis: 6000, idleTimeoutMillis: 10000 } : {}),
    },
  }),
  localization: {
    locales: [
      { label: 'English', code: 'en' },
      { label: 'አማርኛ (Amharic)', code: 'am' },
    ],
    defaultLocale: 'en',
    fallback: true,
  },
  plugins: [
    seoPlugin({
      collections: [
        'categories',
        'destinations',
        'stories',
        'events',
        'businesses',
        'itineraries',
        'practical-guides',
      ],
      uploadsCollection: 'media',
      generateTitle: ({ doc }) =>
        `${doc?.title ?? doc?.name ?? 'Visit Gofa'} | VisitGofa.com`,
      generateDescription: ({ doc }) =>
        doc?.summary ??
        doc?.excerpt ??
        doc?.description ??
        'Discover Gofa Zone in southwestern Ethiopia.',
    }),
    ...(s3Enabled
      ? [
          s3Storage({
            collections: { media: true },
            bucket: process.env.S3_BUCKET!,
            config: {
              endpoint: process.env.S3_ENDPOINT!,
              region: process.env.S3_REGION || 'auto',
              credentials: {
                accessKeyId: process.env.S3_ACCESS_KEY_ID!,
                secretAccessKey: process.env.S3_SECRET_ACCESS_KEY!,
              },
            },
          }),
        ]
      : []),
  ],
})
