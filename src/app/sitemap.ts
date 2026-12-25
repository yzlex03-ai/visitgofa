import type { MetadataRoute } from 'next'
import { GOFA_DESTINATIONS } from '@/data/gofa-destinations'
import { GOFA_CURATED_ITINERARIES } from '@/data/gofa-itineraries'
import { GOFA_STORIES } from '@/data/gofa-stories-events'
import { SITE_URL } from '@/lib/search-policy'

const LOCALES = ['en', 'am'] as const

function buildLocalizedEntries(
  relativePath: string,
  priority: number,
  changeFrequency: MetadataRoute.Sitemap[number]['changeFrequency'],
): MetadataRoute.Sitemap {
  const normalized =
    relativePath === '/' || relativePath === ''
      ? ''
      : relativePath.startsWith('/')
        ? relativePath
        : `/${relativePath}`

  const languages = {
    en: `${SITE_URL}/en${normalized}`,
    am: `${SITE_URL}/am${normalized}`,
  }

  return LOCALES.map((locale) => ({
    url: `${SITE_URL}/${locale}${normalized}`,
    changeFrequency,
    priority,
    alternates: {
      languages,
    },
  }))
}

export default function sitemap(): MetadataRoute.Sitemap {
  if (!SITE_URL) return []
  const staticRoutes: Array<{
    path: string
    priority: number
    changeFrequency: MetadataRoute.Sitemap[number]['changeFrequency']
  }> = [
    { path: '', priority: 1.0, changeFrequency: 'weekly' },
    { path: '/destinations', priority: 0.95, changeFrequency: 'weekly' },
    { path: '/areas', priority: 0.85, changeFrequency: 'monthly' },
    { path: '/things-to-do', priority: 0.95, changeFrequency: 'weekly' },
    { path: '/events', priority: 0.9, changeFrequency: 'weekly' },
    { path: '/plan', priority: 0.95, changeFrequency: 'weekly' },
    { path: '/plan/builder', priority: 0.85, changeFrequency: 'weekly' },
    { path: '/plan/when-to-go', priority: 0.85, changeFrequency: 'monthly' },
    { path: '/plan/travel-with-care', priority: 0.8, changeFrequency: 'monthly' },
    { path: '/news', priority: 0.9, changeFrequency: 'daily' },
    { path: '/about', priority: 0.8, changeFrequency: 'monthly' },
    { path: '/contact', priority: 0.6, changeFrequency: 'monthly' },
    { path: '/search', priority: 0.7, changeFrequency: 'weekly' },
    { path: '/map', priority: 0.85, changeFrequency: 'weekly' },
    { path: '/stories', priority: 0.85, changeFrequency: 'weekly' },
    { path: '/gallery', priority: 0.8, changeFrequency: 'weekly' },
    { path: '/culture', priority: 0.85, changeFrequency: 'monthly' },
  ]

  const entries: MetadataRoute.Sitemap = []

  for (const route of staticRoutes) {
    entries.push(
      ...buildLocalizedEntries(route.path, route.priority, route.changeFrequency),
    )
  }

  for (const dest of GOFA_DESTINATIONS) {
    entries.push(
      ...buildLocalizedEntries(`/destinations/${dest.slug}`, 0.9, 'weekly'),
    )
  }

  for (const itin of GOFA_CURATED_ITINERARIES) {
    entries.push(
      ...buildLocalizedEntries(`/plan/${itin.slug}`, 0.9, 'weekly'),
    )
  }

  // The local services directory stays out of the sitemap until real,
  // consenting businesses are listed (decision D5).

  for (const story of GOFA_STORIES) {
    entries.push(
      ...buildLocalizedEntries(`/stories/${story.slug}`, 0.8, 'monthly'),
    )
  }

  return entries
}
