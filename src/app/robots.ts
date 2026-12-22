import type { MetadataRoute } from 'next'
import { SITE_URL } from '@/lib/search-policy'

export default function robots(): MetadataRoute.Robots {
  if (!SITE_URL) return { rules: { userAgent: '*', disallow: '/' } }
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/admin', '/api/'],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  }
}
