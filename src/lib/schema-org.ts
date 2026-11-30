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

const BASE_URL = process.env.NEXT_PUBLIC_SERVER_URL || 'https://visitgofa.com'

const BUSINESS_SCHEMA_TYPE: Record<BusinessType, string> = {
  hotel: 'Hotel',
  guesthouse: 'LodgingBusiness',
  restaurant: 'Restaurant',
  coffee_house: 'CafeOrCoffeeShop',
  tour_operator: 'TravelAgency',
  local_guide: 'TouristInformationCenter',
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

export function buildTourismOrganizationJsonLd(locale: AppLocale) {
  return {
    '@context': 'https://schema.org',
    '@type': 'TouristInformationCenter',
    name:
      locale === 'am'
        ? 'ጎፋን ይጎብኙ (VisitGofa.com)'
        : 'VisitGofa.com — Official Gofa Zone Tourism Portal',
    url: `${BASE_URL}/${locale}`,
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Sawla',
      addressRegion: 'Gofa Zone, South Ethiopia Regional State',
      addressCountry: 'ET',
    },
    geo: {
      '@type': 'GeoCoordinates',
      latitude: 6.2994,
      longitude: 36.8852,
    },
  }
}

export function buildDestinationJsonLd(dest: GofaDestination, locale: AppLocale) {
  return {
    '@context': 'https://schema.org',
    '@type': ['TouristDestination', 'TouristAttraction'],
    name: tField(dest.title, locale),
    description: tField(dest.summary, locale),
    url: `${BASE_URL}/${locale}/destinations/${dest.slug}`,
    touristType: [dest.category, 'Cultural Tourism', 'Eco-Tourism', 'Highland Trekking'],
    geo: {
      '@type': 'GeoCoordinates',
      latitude: dest.coordinates.lat,
      longitude: dest.coordinates.lng,
      elevation: `${dest.elevationMeters}m`,
    },
    address: {
      '@type': 'PostalAddress',
      addressLocality: tField(dest.woreda, locale),
      addressRegion: 'Gofa Zone, South Ethiopia Regional State',
      addressCountry: 'ET',
    },
    isAccessibleForFree: true,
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
      name: 'VisitGofa.com',
      url: BASE_URL,
    },
  }
}

export function buildEventJsonLd(event: GofaCulturalEvent, locale: AppLocale) {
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
      geo: {
        '@type': 'GeoCoordinates',
        latitude: event.coordinates.lat,
        longitude: event.coordinates.lng,
      },
    },
  }
}

/**
 * Generates truthful Schema.org JSON-LD for a local business listing.
 * Intentionally omits ratings, review counts, and opening hours unless verified.
 */
export function buildBusinessJsonLd(business: GofaBusiness, locale: AppLocale) {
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
  businesses: GofaBusiness[],
  locale: AppLocale,
) {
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
        description: `${tField(stage.overnightBase, locale)} · ${stage.stageDistanceKm} km (${stage.distanceProvenance}) · ${stage.targetElevationMeters}m`,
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
        name: 'totalEstimatedDistanceKm',
        value: itinerary.totalEstimatedDistanceKm,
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

export const SITE_URL = BASE_URL
export { BASE_URL }

/**
 * Generates Schema.org WebSite JSON-LD with SearchAction pointing to the
 * bilingual Grounded AI Travel Assistant & Unified Search route (`/[locale]/assistant?q={search_term_string}`).
 */
export function buildWebSiteSearchActionJsonLd(locale: AppLocale) {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name:
      locale === 'am'
        ? 'ጎፋን ይጎብኙ (VisitGofa.com)'
        : 'VisitGofa.com — Official Gofa Zone Tourism Portal',
    url: `${BASE_URL}/${locale}`,
    inLanguage: locale,
    potentialAction: {
      '@type': 'SearchAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: `${BASE_URL}/${locale}/assistant?q={search_term_string}`,
      },
      'query-input': 'required name=search_term_string',
    },
  }
}

/**
 * Generates Schema.org FAQPage JSON-LD for the bilingual Practical Visitor Information
 * & Cultural Etiquette Hub (`/[locale]/practical`).
 */
export function buildPracticalFaqJsonLd(
  faqs: GofaPracticalFaq[],
  locale: AppLocale,
) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    inLanguage: locale,
    url: `${BASE_URL}/${locale}/practical`,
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
