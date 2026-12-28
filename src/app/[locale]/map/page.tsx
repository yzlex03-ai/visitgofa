import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'
import { GofaMapExplorer } from '@/components/GofaMapExplorer'
import {
  buildBreadcrumbJsonLd,
  buildCanonicalAlternates,
} from '@/lib/schema-org'
import type { AppLocale } from '@/i18n/routing'

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  const typedLocale = locale as AppLocale
  const tMap = await getTranslations({ locale, namespace: 'Map' })
  return {
    title: `${tMap('heading')} | VisitGofa`,
    description: tMap('subheading'),
    alternates: buildCanonicalAlternates(typedLocale, '/map'),
  }
}

export default async function InteractiveMapPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>
  searchParams: Promise<{ place?: string }>
}) {
  const { locale } = await params
  const { place } = await searchParams
  const typedLocale = locale as AppLocale
  const tMap = await getTranslations('Map')
  const tBrand = await getTranslations('Brand')

  const breadcrumbJsonLd = buildBreadcrumbJsonLd(typedLocale, [
    { name: tBrand('name'), path: '' },
    { name: tMap('heading'), path: '/map' },
  ])

  return (
    <main className="mx-auto max-w-7xl px-6 py-14 [overflow-wrap:anywhere]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      <div className="border-b border-gofa-hair pb-8">
        <p className="text-xs font-semibold uppercase tracking-widest text-gofa-terracotta">
          {tMap('kicker')}
        </p>
        <h1 className="mt-2 font-display text-4xl font-normal text-gofa-ink sm:text-5xl">
          {tMap('heading')}
        </h1>
        <p className="mt-3 max-w-3xl text-base text-gofa-slate">
          {tMap('subheading')}
        </p>
      </div>

      <div className="mt-10">
        <GofaMapExplorer
          key={place}
          locale={typedLocale}
          initialSlug={place}
          labels={{
            heading: tMap('heading'),
            unavailable: tMap('unavailable'),
            filterCategory: tMap('filterCategory'),
            allCategories: tMap('allCategories'),
            showTrails: tMap('showTrails'),
            showBusinesses: tMap('showBusinesses'),
            selectedPlace: tMap('selectedPlace'),
            nearestNeighbors: tMap('nearestNeighbors'),
            nearbyServicesHeading: tMap('nearbyServicesHeading'),
            sampleServiceBadge: tMap('sampleServiceBadge'),
            verifiedServiceBadge: tMap('verifiedServiceBadge'),
            browseDirectory: tMap('browseDirectory'),
            matchingItinerariesHeading: tMap('matchingItinerariesHeading'),
            openTripPlanner: tMap('openTripPlanner'),
            daysUnit: tMap('daysUnit'),
            openGuide: tMap('openGuide'),
            corridorsHeading: tMap('corridorsHeading'),
            corridorsSub: tMap('corridorsSub'),
            flyTo: tMap('flyTo'),
            previewNote: tMap('previewNote'),
            openFullMap: tMap('openFullMap'),
          }}
        />
      </div>
    </main>
  )
}
