import en from '../../messages/en.json'
import am from '../../messages/am.json'
import type { AppLocale } from '@/i18n/routing'
import { GOFA_DESTINATIONS, tField } from '@/data/gofa-destinations'
import { getTravelPromises } from '@/data/gofa-promise'
import { formatMonthName } from '@/lib/dates'

// VisitGofa's own guide pages, so site search can find them too. Nothing here
// is new text: each page is found by its own heading and introduction, and by
// words the page itself shows (section headings, month names, woreda names,
// travel promise lines). Synonyms below are search words only, never shown.

type Messages = typeof en
type Namespace = keyof Messages

export interface SitePage {
  slug: string
  path: string
  namespace: Namespace
  // Other message keys of the same namespace that the page shows as headings.
  sections: string[]
  keywords: (locale: AppLocale) => string[]
  // Extra words the page shows that come from data, not messages.
  shown?: (locale: AppLocale) => string[]
}

const MONTHS = Array.from({ length: 12 }, (_, i) => i + 1)

function ethiopianMonthNames(locale: AppLocale) {
  // The Ethiopian month names, from the browser's own calendar data, so the
  // Amharic month guide is found by ታኅሣሥ as well as ዲሴምበር.
  const format = new Intl.DateTimeFormat(locale === 'am' ? 'am-ET-u-ca-ethiopic' : 'en-GB-u-ca-ethiopic', {
    month: 'long',
    timeZone: 'UTC',
  })
  const names = new Set<string>()
  for (let day = 0; day < 365; day += 10) {
    names.add(format.format(new Date(Date.UTC(2026, 0, 1 + day, 12))))
  }
  return Array.from(names)
}

export const SITE_PAGES: SitePage[] = [
  {
    slug: 'things-to-do',
    path: '/things-to-do',
    namespace: 'ThingsToDo',
    sections: ['routesHeading', 'eventsHeading'],
    keywords: (l) => (l === 'am' ? ['የሚደረጉ', 'ፍላጎት'] : ['things to do', 'activities', 'interests']),
  },
  {
    slug: 'plan',
    path: '/plan',
    namespace: 'PlanHub',
    sections: ['itinerariesHeading', 'plannerHeading', 'tipsHeading'],
    keywords: (l) => (l === 'am' ? ['ጉዞ', 'እቅድ', 'ምክሮች'] : ['plan', 'trip', 'travel tips', 'itineraries']),
  },
  {
    slug: 'when-to-go',
    path: '/plan/when-to-go',
    namespace: 'Months',
    sections: [],
    keywords: (l) => (l === 'am' ? ['ወር', 'ወቅት', 'መቼ'] : ['month', 'months', 'season', 'weather', 'when to go', 'best time']),
    shown: (l) => [...MONTHS.map((m) => formatMonthName(m, l)), ...ethiopianMonthNames(l)],
  },
  {
    slug: 'areas',
    path: '/areas',
    namespace: 'Areas',
    sections: [],
    keywords: (l) => (l === 'am' ? ['ወረዳ', 'አካባቢ'] : ['area', 'areas', 'woreda', 'woredas', 'district']),
    shown: (l) => Array.from(new Set(GOFA_DESTINATIONS.map((d) => tField(d.woreda, l)).filter(Boolean))),
  },
  {
    slug: 'gallery',
    path: '/gallery',
    namespace: 'Gallery',
    sections: [],
    keywords: (l) => (l === 'am' ? ['ፎቶ', 'ፎቶዎች', 'ምስል'] : ['photo', 'photos', 'pictures', 'gallery', 'images']),
  },
  {
    slug: 'culture',
    path: '/culture',
    namespace: 'Culture',
    sections: ['festivalsHeading', 'faithHeading', 'marketHeading'],
    keywords: (l) => (l === 'am' ? ['ባህል', 'ቅርስ', 'ታሪክ'] : ['culture', 'heritage', 'history', 'traditions']),
  },
  {
    slug: 'travel-with-care',
    path: '/plan/travel-with-care',
    namespace: 'Promise',
    sections: ['promiseHeading'],
    keywords: (l) => (l === 'am' ? ['ጥንቃቄ', 'ቃል ኪዳን', 'ፈቃድ'] : ['respect', 'responsible', 'care', 'promise', 'etiquette']),
    shown: (l) => getTravelPromises().map((p) => tField(p.text, l)),
  },
  {
    slug: 'news',
    path: '/news',
    namespace: 'News',
    sections: ['latestVideosHeading', 'followHeading'],
    keywords: (l) => (l === 'am' ? ['ዜና', 'ዜናዎች', 'ቪዲዮ'] : ['news', 'updates', 'videos', 'youtube', 'facebook']),
  },
  {
    slug: 'about',
    path: '/about',
    namespace: 'About',
    sections: ['peopleHeading', 'historyHeading'],
    keywords: (l) => (l === 'am' ? ['ስለ', 'ጎፋ ዞን'] : ['about', 'gofa zone', 'people', 'languages']),
  },
  {
    slug: 'contact',
    path: '/contact',
    namespace: 'Contact',
    sections: ['contactHeading', 'travelHeading'],
    keywords: (l) => (l === 'am' ? ['ያግኙን', 'ኢሜይል', 'ስልክ'] : ['contact', 'email', 'phone', 'reach']),
  },
]

export function sitePageText(page: SitePage, locale: AppLocale) {
  const messages = (locale === 'am' ? am : en)[page.namespace] as Record<string, unknown>
  const read = (key: string) => {
    const value = messages[key]
    if (typeof value !== 'string' || !value.trim()) {
      throw new Error(`Site page ${page.slug} needs ${String(page.namespace)}.${key} in ${locale}`)
    }
    return value
  }
  return {
    title: read('heading'),
    summary: read('intro'),
    sections: page.sections.map(read),
    shown: page.shown?.(locale) ?? [],
  }
}
