import type { Metadata } from 'next'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import { GOFA_DESTINATIONS, tField } from '@/data/gofa-destinations'
import { SavedPlacesSheet, type SheetPlace } from '@/components/SavedPlacesSheet'
import { TripSheetOffline } from '@/components/TripSheetOffline'
import { buildBreadcrumbJsonLd, buildCanonicalAlternates } from '@/lib/schema-org'
import type { AppLocale } from '@/i18n/routing'

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  const tSaved = await getTranslations({ locale, namespace: 'Saved' })
  return {
    title: `${tSaved('heading')} | VisitGofa`,
    description: tSaved('intro'),
    alternates: buildCanonicalAlternates(locale as AppLocale, '/plan/saved'),
    // Each visitor's own list, so there is nothing here for search engines.
    robots: { index: false, follow: true },
  }
}

export default async function SavedPlacesPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  const typedLocale = locale as AppLocale
  setRequestLocale(typedLocale)
  const tSaved = await getTranslations('Saved')
  const tBrand = await getTranslations('Brand')
  const tPlan = await getTranslations('PlanHub')
  const tDest = await getTranslations('Destination')

  // The sheet shows only what each place guide already says.
  const places: SheetPlace[] = GOFA_DESTINATIONS.map((d) => ({
    slug: d.slug,
    title: tField(d.title, typedLocale),
    tagline: tField(d.tagline, typedLocale),
    woreda: tField(d.woreda, typedLocale),
    summary: tField(d.summary, typedLocale),
    facts: [
      d.facts?.bestSeason && { label: tDest('factSeason'), value: tField(d.facts.bestSeason, typedLocale) },
      d.facts?.access && { label: tDest('factAccess'), value: tField(d.facts.access, typedLocale) },
      d.facts?.fee && { label: tDest('factFee'), value: tField(d.facts.fee, typedLocale) },
      d.facts?.timeToAllow && { label: tDest('factTime'), value: tField(d.facts.timeToAllow, typedLocale) },
    ].filter((f): f is { label: string; value: string } => Boolean(f)),
    mapped: Boolean(d.coordinates),
  }))

  const breadcrumbJsonLd = buildBreadcrumbJsonLd(typedLocale, [
    { name: tBrand('name'), path: '' },
    { name: tPlan('heading'), path: '/plan' },
    { name: tSaved('heading'), path: '/plan/saved' },
  ])

  return (
    <main className="mx-auto max-w-4xl px-4 py-14 [overflow-wrap:anywhere] sm:px-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <h1 className="font-display text-4xl font-normal text-gofa-ink sm:text-5xl">{tSaved('heading')}</h1>
      <p className="mt-4 text-lg leading-relaxed text-gofa-slate">{tSaved('intro')}</p>
      <p className="no-print mt-2 text-sm text-gofa-slate">{tSaved('privacy')}</p>
      <TripSheetOffline locale={typedLocale} note={tSaved('offline')} />
      <noscript>
        <p className="mt-6 text-sm text-gofa-ink">{tSaved('noScript')}</p>
      </noscript>
      <SavedPlacesSheet
        locale={typedLocale}
        places={places}
        labels={{
          empty: tSaved('empty'),
          browse: tSaved('browse'),
          count: tSaved('count'),
          remove: tSaved('remove'),
          clear: tSaved('clear'),
          print: tSaved('print'),
          readGuide: tDest('viewDetails'),
          onMap: tSaved('onMap'),
          woreda: tDest('factWoreda'),
        }}
      />
    </main>
  )
}
