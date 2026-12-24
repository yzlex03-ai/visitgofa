import { withPayload } from '@payloadcms/next/withPayload'
import createNextIntlPlugin from 'next-intl/plugin'

const withNextIntl = createNextIntlPlugin('./src/i18n/request.ts')

// Origin of an optional https URL from the environment, or nothing.
function originOf(value) {
  try {
    const url = new URL((value ?? '').trim())
    return url.protocol === 'https:' ? url.origin : ''
  } catch {
    return ''
  }
}

const umamiOrigin = originOf(process.env.NEXT_PUBLIC_UMAMI_SCRIPT_URL)
const mapOrigin = originOf(process.env.NEXT_PUBLIC_MAP_STYLE_URL) || 'https://tiles.openfreemap.org'
const isDev = process.env.NODE_ENV !== 'production'

// Next.js hydration needs inline scripts, so script-src keeps 'unsafe-inline'.
// The policy still blocks plugins, foreign frames, form posts to other sites
// and connections to anything but the map tiles and analytics.
const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ''} ${umamiOrigin}`.trim(),
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https:",
  "font-src 'self' data:",
  `connect-src 'self' ${mapOrigin} ${umamiOrigin}`.trim(),
  "worker-src 'self' blob:",
  "child-src 'self' blob:",
  'frame-src https://www.youtube-nocookie.com',
  "frame-ancestors 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join('; ')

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
    // Put the site's one small stylesheet (about 7 KB compressed) in the HTML,
    // so phones on slow data don't wait for a second request before drawing
    // text. Lighthouse estimated this saves about 1 s of render blocking.
    inlineCss: true,
    // app/global-not-found.tsx: a 404 page the server renders in full, with
    // <html lang> set from the address, for addresses that match no page.
    globalNotFound: true,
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
            key: 'Content-Security-Policy',
            value: contentSecurityPolicy,
          },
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
