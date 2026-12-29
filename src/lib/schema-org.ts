import {
  tField,
  type GofaDestination,
} from '@/data/gofa-destinations'
import type {
  GofaCulturalEvent,
  GofaEditorialStory,
} from '@/data/gofa-stories-events'
import type { BusinessType, GofaBusiness } from '@/data/gofa-businesses'
import type { GofaCuratedItinerary } from '@/data/gofa-itineraries'
import type { GofaPracticalFaq } from '@/data/gofa-practical'
import type { AppLocale } from '@/i18n/routing'
import { PHOTO_CREDIT, PHOTO_CREDIT_PAGE, type GofaPhoto } from '@/data/gofa-photos'

import { SITE_URL } from './search-policy'
import { isScheduledEvent } from '@/data/gofa-stories-events'
import { isPublicBusiness } from '@/data/gofa-businesses'

const BASE_URL = SITE_URL ?? ''

const BUSINESS_SCHEMA_TYPE: Record<BusinessType, string> = {
  hotel: 'Hotel',
  guesthouse: 'LodgingBusiness',
  restaurant: 'Restaurant',
  coffee_house: 'CafeOrCoffeeShop',
  tour_operator: 'TravelAgency',
  local_guide: 'LocalBusiness',
  transport_4x4: 'LocalBusiness',
  dunguze_shop: 'Store',
}

export interface BreadcrumbItem {
  name: string
  path: string
}

/**
 * Generates localized canonical and hreflang alternates (`en`, `am`, and `x-default`)
 * for Next.js `generateMetadata` on any bilingual route.
 */
export function buildCanonicalAlternates(locale: AppLocale, routePath: string = '') {
  if (!SITE_URL) return undefined
  const normalizedPath = routePath
    ? routePath.startsWith('/')
      ? routePath
      : `/${routePath}`
    : ''

  return {
    canonical: `${BASE_URL}/${locale}${normalizedPath}`,
    languages: {
      en: `${BASE_URL}/en${normalizedPath}`,
      am: `${BASE_URL}/am${normalizedPath}`,
      'x-default': `${BASE_URL}/en${normalizedPath}`,
    },
  }
}

/**
 * Generates valid Schema.org BreadcrumbList JSON-LD for hierarchical navigation.
 */
export function buildBreadcrumbJsonLd(
  locale: AppLocale,
  items: BreadcrumbItem[],
) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => {
      const normalized = item.path
        ? item.path.startsWith('/')
          ? item.path
          : `/${item.path}`
        : ''
      return {
        '@type': 'ListItem',
        position: idx + 1,
        name: item.name,
        item: `${BASE_URL}/${locale}${normalized}`,
      }
    }),
  }
}

// The zone itself, as the place pages and the areas page name it.
function gofaZone(locale: AppLocale) {
  return { '@type': 'AdministrativeArea', name: locale === 'am' ? 'ጎፋ ዞን' : 'Gofa Zone' }
}

// Where a place lies, as its own guide names it. A guide that names no woreda
// gives the whole zone, and nothing narrower is claimed for it.
function placeArea(dest: GofaDestination, locale: AppLocale) {
  if (dest.woreda.en === 'Gofa Zone') return gofaZone(locale)
  return { '@type': 'Place', name: tField(dest.woreda, locale), containedInPlace: gofaZone(locale) }
}

/** A photo as the page shows it: its caption, who posted it, when, and the post. */
export function buildPhotoJsonLd(photo: GofaPhoto, locale: AppLocale) {
  const credit = tField(PHOTO_CREDIT, locale)
  return {
    '@type': 'ImageObject',
    contentUrl: `${BASE_URL}${photo.src}`,
    width: photo.width,
    height: photo.height,
    caption: tField(photo.alt, locale),
    creditText: credit,
    creator: { '@type': 'Organization', name: credit, url: PHOTO_CREDIT_PAGE },
    datePublished: photo.postedOn,
    isBasedOn: photo.postUrl,
  }
}

export interface ShownFact {
  label: string
  value: string
}

export function buildDestinationJsonLd(
  dest: GofaDestination,
  locale: AppLocale,
  shown: { photos?: GofaPhoto[]; facts?: ShownFact[] } = {},
) {
  const photos = shown.photos ?? []
  const facts = shown.facts ?? []
  return {
    '@context': 'https://schema.org',
    '@type': ['TouristDestination', 'TouristAttraction'],
    name: tField(dest.title, locale),
    description: tField(dest.summary, locale),
    url: `${BASE_URL}/${locale}/destinations/${dest.slug}`,
    inLanguage: locale,
    touristType: [dest.category],
    subjectOf: dest.sources.map(source => source.url),
    ...(dest.sameAs?.length ? { sameAs: dest.sameAs.map(link => link.url) } : {}),
    address: {
      '@type': 'PostalAddress',
      addressLocality: tField(dest.woreda, locale),
      addressRegion: 'Gofa Zone, South Ethiopia Regional State',
      addressCountry: 'ET',
    },
    containedInPlace: placeArea(dest, locale),
    ...(photos.length ? { image: photos.map(photo => buildPhotoJsonLd(photo, locale)) } : {}),
    ...(facts.length
      ? { additionalProperty: facts.map(fact => ({ '@type': 'PropertyValue', name: fact.label, value: fact.value })) }
      : {}),
  }
}

/** The areas page: each woreda or area its guides name, and the places in it. */
export function buildAreasJsonLd(
  locale: AppLocale,
  areas: Array<{ places: GofaDestination[]; zoneWide: boolean }>,
) {
  const place = (dest: GofaDestination) => ({
    '@type': 'TouristAttraction',
    name: tField(dest.title, locale),
    url: `${BASE_URL}/${locale}/destinations/${dest.slug}`,
  })
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    url: `${BASE_URL}/${locale}/areas`,
    inLanguage: locale,
    numberOfItems: areas.length,
    itemListElement: areas.map(({ places, zoneWide }, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      item: zoneWide
        ? { ...gofaZone(locale), containsPlace: places.map(place) }
        : { ...placeArea(places[0], locale), containsPlace: places.map(place) },
    })),
  }
}

export function buildStoryJsonLd(story: GofaEditorialStory, locale: AppLocale) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: tField(story.title, locale),
    description: tField(story.excerpt, locale),
    datePublished: story.publishedAt,
    inLanguage: locale,
    url: `${BASE_URL}/${locale}/stories/${story.slug}`,
    author: {
      '@type': 'Organization',
      name: tField(story.authorName, locale),
    },
    publisher: {
      '@type': 'Organization',
      name: 'VisitGofa',
      url: SITE_URL,
    },
  }
}

export function buildEventJsonLd(event: GofaCulturalEvent, locale: AppLocale, now = new Date()) {
  if (!isScheduledEvent(event, now)) return null
  return {
    '@context': 'https://schema.org',
    '@type': 'Event',
    name: tField(event.title, locale),
    description: tField(event.summary, locale),
    startDate: event.startDate,
    endDate: event.endDate || event.startDate,
    eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
    eventStatus: 'https://schema.org/EventScheduled',
    location: {
      '@type': 'Place',
      name: tField(event.venueName, locale),
      address: {
        '@type': 'PostalAddress',
        addressLocality: tField(event.woreda, locale),
        addressRegion: 'Gofa Zone, South Ethiopia Regional State',
        addressCountry: 'ET',
      },
      ...(event.coordinates && {
        geo: {
          '@type': 'GeoCoordinates',
          latitude: event.coordinates.lat,
          longitude: event.coordinates.lng,
        },
      }),
    },
  }
}

/**
 * Generates truthful Schema.org JSON-LD for a local business listing.
 * Intentionally omits ratings, review counts, and opening hours unless verified.
 */
export function buildBusinessJsonLd(business: GofaBusiness, locale: AppLocale) {
  if (!isPublicBusiness(business)) return null
  return {
    '@context': 'https://schema.org',
    '@type': BUSINESS_SCHEMA_TYPE[business.businessType],
    name: tField(business.name, locale),
    description: tField(business.description, locale),
    url: `${BASE_URL}/${locale}/directory/${business.slug}`,
    address: {
      '@type': 'PostalAddress',
      addressLocality: tField(business.town, locale),
      addressRegion: `${tField(business.woreda, locale)}, Gofa Zone, South Ethiopia Regional State`,
      addressCountry: 'ET',
    },
    geo: {
      '@type': 'GeoCoordinates',
      latitude: business.coordinates.lat,
      longitude: business.coordinates.lng,
    },
    additionalProperty: [
      {
        '@type': 'PropertyValue',
        name: 'recordType',
        value: business.recordType,
      },
      {
        '@type': 'PropertyValue',
        name: 'verificationStatus',
        value: business.verificationStatus,
      },
    ],
    ...(business.contact.website ? { sameAs: [business.contact.website] } : {}),
  }
}

/**
 * Generates Schema.org ItemList JSON-LD for the Local Business & Service Directory index page.
 * Explicitly annotates recordType and verificationStatus and never fabricates ratings or opening hours.
 */
export function buildDirectoryItemListJsonLd(
  listings: GofaBusiness[],
  locale: AppLocale,
) {
  const businesses = listings.filter(isPublicBusiness)
  if (!businesses.length) return null
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name:
      locale === 'am'
        ? 'የጎፋ ዞን የንግድ እና የቱሪዝም አገልግሎት ማውጫ'
        : 'Gofa Zone Local Business & Service Directory',
    numberOfItems: businesses.length,
    itemListElement: businesses.map((biz, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      url: `${BASE_URL}/${locale}/directory/${biz.slug}`,
      item: {
        '@type': BUSINESS_SCHEMA_TYPE[biz.businessType],
        name: tField(biz.name, locale),
        description: tField(biz.tagline, locale),
        url: `${BASE_URL}/${locale}/directory/${biz.slug}`,
        address: {
          '@type': 'PostalAddress',
          addressLocality: tField(biz.town, locale),
          addressRegion: `${tField(biz.woreda, locale)}, Gofa Zone, South Ethiopia Regional State`,
          addressCountry: 'ET',
        },
        geo: {
          '@type': 'GeoCoordinates',
          latitude: biz.coordinates.lat,
          longitude: biz.coordinates.lng,
        },
      },
    })),
  }
}

/**
 * Generates truthful Schema.org TouristTrip JSON-LD for a curated Gofa Zone itinerary.
 * Master Prompt Section 6D compliance:
 * - Never emits binding `offers` / `Offer` price quotations.
 * - Explicitly discloses illustrative estimate provenance (`isEstimateOnly: true`,
 *   `illustrativeExchangeRateEtbPerUsd`, `exchangeRateConfigDate`) via `additionalProperty`.
 */
export function buildItineraryJsonLd(
  itinerary: GofaCuratedItinerary,
  locale: AppLocale,
) {
  return {
    '@context': 'https://schema.org',
    '@type': 'TouristTrip',
    name: tField(itinerary.title, locale),
    description: tField(itinerary.summary, locale),
    url: `${BASE_URL}/${locale}/plan/${itinerary.slug}`,
    inLanguage: locale,
    touristType: [
      itinerary.travelStyle,
      'Gofa Zone Tourism',
      'Highland & Cultural Travel',
    ],
    itinerary: {
      '@type': 'ItemList',
      numberOfItems: itinerary.dailyStages.length,
      itemListElement: itinerary.dailyStages.map((stage) => ({
        '@type': 'ListItem',
        position: stage.dayNumber,
        name: tField(stage.stageTitle, locale),
        description: tField(stage.overnightBase, locale),
      })),
    },
    additionalProperty: [
      {
        '@type': 'PropertyValue',
        name: 'durationDays',
        value: itinerary.durationDays,
      },
      {
        '@type': 'PropertyValue',
        name: 'isEstimateOnly',
        value: true,
      },
      {
        '@type': 'PropertyValue',
        name: 'illustrativePerPersonEstimateEtb',
        value: itinerary.illustrativeDefaultBudget.estimatedPerPersonEtb,
      },
      {
        '@type': 'PropertyValue',
        name: 'illustrativePerPersonEstimateUsd',
        value: itinerary.illustrativeDefaultBudget.estimatedPerPersonUsd,
      },
      {
        '@type': 'PropertyValue',
        name: 'illustrativeExchangeRateEtbPerUsd',
        value:
          itinerary.illustrativeDefaultBudget.illustrativeExchangeRateEtbPerUsd,
      },
      {
        '@type': 'PropertyValue',
        name: 'exchangeRateConfigDate',
        value: itinerary.illustrativeDefaultBudget.exchangeRateConfigDate,
      },
    ],
  }
}

/**
 * Generates Schema.org ItemList JSON-LD for the Travel Planner hub page (`/[locale]/plan`).
 */
export function buildItineraryListJsonLd(
  itineraries: GofaCuratedItinerary[],
  locale: AppLocale,
) {
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name:
      locale === 'am'
        ? 'የጎፋ ዞን የተመረጡ የ2፣ የ4 እና የ7 ቀናት የጉዞ መርሐ-ግብሮች'
        : 'Gofa Zone Curated 2-Day, 4-Day & 7-Day Travel Itineraries',
    numberOfItems: itineraries.length,
    itemListElement: itineraries.map((it, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      url: `${BASE_URL}/${locale}/plan/${it.slug}`,
      item: buildItineraryJsonLd(it, locale),
    })),
  }
}


// The assistant question link opens a conversation, not a site search.
export function buildWebSiteJsonLd(locale: AppLocale) {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name:
      locale === 'am'
        ? 'VisitGofa — የጎፋ ዞን የጉዞ መመሪያ'
        : 'VisitGofa — Gofa Zone travel guide',
    url: `${BASE_URL}/${locale}`,
    inLanguage: locale,
  }
}

/**
 * Generates Schema.org FAQPage JSON-LD for the bilingual Practical Visitor Information
 * & Cultural Etiquette Hub (`/[locale]/plan`).
 */
export function buildPracticalFaqJsonLd(
  faqs: GofaPracticalFaq[],
  locale: AppLocale,
) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    inLanguage: locale,
    url: `${BASE_URL}/${locale}/plan`,
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: tField(faq.question, locale),
      acceptedAnswer: {
        '@type': 'Answer',
        text: tField(faq.answer, locale),
      },
    })),
  }
}
