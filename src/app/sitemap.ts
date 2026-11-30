import type { MetadataRoute } from 'next'
import { GOFA_CATEGORIES, GOFA_DESTINATIONS } from '@/data/gofa-destinations'
import { GOFA_BUSINESSES } from '@/data/gofa-businesses'
import { GOFA_CURATED_ITINERARIES } from '@/data/gofa-itineraries'
import { GOFA_STORIES } from '@/data/gofa-stories-events'
import { SITE_URL } from '@/lib/schema-org'

const LOCALES = ['en', 'am'] as const
const LAST_MODIFIED = new Date('2026-11-28T12:00:00+03:00')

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
    lastModified: LAST_MODIFIED,
    changeFrequency,
    priority,
    alternates: {
      languages,
    },
  }))
}

export default function sitemap(): MetadataRoute.Sitemap {
  const staticRoutes: Array<{
    path: string
    priority: number
    changeFrequency: MetadataRoute.Sitemap[number]['changeFrequency']
  }> = [
    { path: '', priority: 1.0, changeFrequency: 'weekly' },
    { path: '/destinations', priority: 0.95, changeFrequency: 'weekly' },
    { path: '/plan', priority: 0.95, changeFrequency: 'weekly' },
    { path: '/practical', priority: 0.9, changeFrequency: 'weekly' },
    { path: '/assistant', priority: 0.9, changeFrequency: 'weekly' },
    { path: '/directory', priority: 0.9, changeFrequency: 'weekly' },
    { path: '/map', priority: 0.9, changeFrequency: 'weekly' },
    { path: '/events', priority: 0.85, changeFrequency: 'weekly' },
    { path: '/stories', priority: 0.85, changeFrequency: 'weekly' },
  ]

  const entries: MetadataRoute.Sitemap = []

  for (const route of staticRoutes) {
    entries.push(
      ...buildLocalizedEntries(route.path, route.priority, route.changeFrequency),
    )
  }

  for (const cat of GOFA_CATEGORIES) {
    entries.push(
      ...buildLocalizedEntries(`/categories/${cat.slug}`, 0.85, 'weekly'),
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

  for (const biz of GOFA_BUSINESSES) {
    entries.push(
      ...buildLocalizedEntries(`/directory/${biz.slug}`, 0.8, 'weekly'),
    )
  }

  for (const story of GOFA_STORIES) {
    entries.push(
      ...buildLocalizedEntries(`/stories/${story.slug}`, 0.8, 'monthly'),
    )
  }

  return entries
}
