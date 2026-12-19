import { withPayload } from '@payloadcms/next/withPayload'
import createNextIntlPlugin from 'next-intl/plugin'

const withNextIntl = createNextIntlPlugin('./src/i18n/request.ts')

/** @type {import('next').NextConfig} */
const nextConfig = {
  compress: true,
  poweredByHeader: false,
  images: {
    formats: ['image/avif', 'image/webp'],
    minimumCacheTTL: 86400,
    remotePatterns: [
      { protocol: 'https', hostname: '**.r2.dev' },
      { protocol: 'https', hostname: 'visitgofa.com' },
    ],
  },
  experimental: {
    reactCompiler: false,
  },
  // Old addresses from before the redesign keep working (decisions D3, D4 and D6).
  async redirects() {
    return [
      { source: '/:locale(en|am)/assistant', destination: '/:locale/search', permanent: true },
      { source: '/:locale(en|am)/practical', destination: '/:locale/plan', permanent: true },
      {
        source: '/:locale(en|am)/categories/:interest',
        destination: '/:locale/things-to-do?interest=:interest',
        permanent: true,
      },
    ]
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'X-Frame-Options',
            value: 'SAMEORIGIN',
          },
          {
            key: 'Referrer-Policy',
            value: 'strict-origin-when-cross-origin',
          },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=(self)',
          },
        ],
      },
      {
        // Never cache a response for an unverified track.
        source: '/api/trails/:slug/gpx',
        headers: [
          {
            key: 'Cache-Control',
            value: 'no-store',
          },
        ],
      },
    ]
  },
}

export default withPayload(withNextIntl(nextConfig))
