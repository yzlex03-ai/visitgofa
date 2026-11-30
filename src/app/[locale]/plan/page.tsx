import type { Metadata } from 'next'
import Link from 'next/link'
import { getTranslations } from 'next-intl/server'
import {
  GOFA_CURATED_ITINERARIES,
  GOFA_GATEWAY_CORRIDORS,
  GOFA_SEASONAL_GUIDES,
} from '@/data/gofa-itineraries'
import { tField } from '@/data/gofa-destinations'
import { GofaItineraryBuilder } from '@/components/GofaItineraryBuilder'
import {
  buildBreadcrumbJsonLd,
  buildCanonicalAlternates,
  buildItineraryListJsonLd,
} from '@/lib/schema-org'
import type { AppLocale } from '@/i18n/routing'

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  const typedLocale = locale as AppLocale
  const tPlan = await getTranslations({ locale, namespace: 'Plan' })
  return {
    title: `${tPlan('heading')} | VisitGofa.com`,
    description: tPlan('subheading'),
    alternates: buildCanonicalAlternates(typedLocale, '/plan'),
  }
}

export default async function TravelPlannerPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  const typedLocale = locale as AppLocale
  const tBrand = await getTranslations('Brand')
  const tNav = await getTranslations('Nav')
  const tPlan = await getTranslations('Plan')

  const itemListJsonLd = buildItineraryListJsonLd(
    GOFA_CURATED_ITINERARIES,
    typedLocale,
  )
  const breadcrumbJsonLd = buildBreadcrumbJsonLd(typedLocale, [
    { name: tBrand('name'), path: '' },
    { name: tNav('plan'), path: '/plan' },
  ])

  return (
    <main className="mx-auto max-w-7xl px-6 py-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([itemListJsonLd, breadcrumbJsonLd]),
        }}
      />

      {/* Page Header */}
      <div className="border-b border-gofa-hair pb-10">
        <p className="text-xs font-semibold uppercase tracking-widest text-gofa-terracotta">
          {tPlan('kicker')}
        </p>
        <h1 className="mt-2 font-display text-4xl font-normal text-gofa-ink sm:text-5xl">
          {tPlan('heading')}
        </h1>
        <p className="mt-4 max-w-3xl text-base leading-relaxed text-gofa-slate">
          {tPlan('subheading')}
        </p>
      </div>

      {/* Curated 2-Day, 4-Day & 7-Day Route Cards */}
      <section className="mt-12">
        <h2 className="font-display text-2xl font-normal text-gofa-ink sm:text-3xl">
          {tPlan('curatedCircuitsHeading')}
        </h2>
        <p className="mt-2 max-w-2xl text-sm text-gofa-slate">
          {tPlan('curatedCircuitsSub')}
        </p>

        <div className="mt-6 grid gap-8 lg:grid-cols-3">
          {GOFA_CURATED_ITINERARIES.map((it) => (
            <article
              key={it.slug}
              className="print-break-inside-avoid flex flex-col justify-between border border-gofa-hair bg-gofa-paper transition-colors hover:border-gofa-emerald"
            >
              <div>
                <div className="border-b border-gofa-hair bg-gofa-forest p-6 text-white">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="bg-black/35 px-2.5 py-1 font-mono font-semibold">
                      {it.durationDays} {tPlan('durationDaysLabel')} ·{' '}
                      {it.totalEstimatedDistanceKm} km
                    </span>
                    <span className="bg-amber-900/90 px-2.5 py-1 font-medium text-amber-100">
                      {tPlan('estimateOnlyBadge')}
                    </span>
                  </div>
                  <h3 className="mt-4 font-display text-2xl font-normal leading-snug text-white">
                    {tField(it.title, typedLocale)}
                  </h3>
                </div>

                <div className="space-y-4 p-6">
                  <p className="text-xs font-semibold text-gofa-terracotta">
                    {tField(it.tagline, typedLocale)}
                  </p>
                  <p className="text-sm leading-relaxed text-gofa-slate">
                    {tField(it.summary, typedLocale)}
                  </p>

                  <div className="border-t border-gofa-hair/70 pt-3 text-xs">
                    <p className="text-gofa-slate">
                      {tPlan('elevationRangeLabel')}:{' '}
                      <span className="font-mono font-semibold text-gofa-ink">
                        {tField(it.elevationRangeLabel, typedLocale)}
                      </span>
                    </p>
                    <p className="mt-1 text-gofa-slate">
                      {tPlan('perPersonTotalLabel')}:{' '}
                      <span className="font-mono font-semibold text-gofa-ink">
                        ETB{' '}
                        {it.illustrativeDefaultBudget.estimatedPerPersonEtb.toLocaleString()}{' '}
                        (≈ USD $
                        {it.illustrativeDefaultBudget.estimatedPerPersonUsd})
                      </span>
                    </p>
                  </div>
                </div>
              </div>

              <div className="no-print border-t border-gofa-hair bg-gofa-mist/50 px-6 py-4 text-right text-xs">
                <Link
                  href={`/${typedLocale}/plan/${it.slug}`}
                  className="inline-block bg-gofa-emerald px-4 py-2 font-semibold text-white transition-colors hover:bg-gofa-forest"
                >
                  {tPlan('viewFullItineraryPage')} →
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Interactive Itinerary Builder & ETB/USD Budget Estimator */}
      <section className="mt-16 border-t border-gofa-hair pt-12">
        <GofaItineraryBuilder
          locale={typedLocale}
          labels={{
            modeSelectHeading: tPlan('modeSelectHeading'),
            routeTwoDay: tPlan('routeTwoDay'),
            routeFourDay: tPlan('routeFourDay'),
            routeSevenDay: tPlan('routeSevenDay'),
            routeCustom: tPlan('routeCustom'),
            customBuilderHeading: tPlan('customBuilderHeading'),
            customBuilderSub: tPlan('customBuilderSub'),
            selectDestinationsLabel: tPlan('selectDestinationsLabel'),
            selectActivitiesLabel: tPlan('selectActivitiesLabel'),
            budgetEstimatorHeading: tPlan('budgetEstimatorHeading'),
            budgetEstimatorSub: tPlan('budgetEstimatorSub'),
            durationDaysLabel: tPlan('durationDaysLabel'),
            partySizeLabel: tPlan('partySizeLabel'),
            comfortTierLabel: tPlan('comfortTierLabel'),
            tierBudget: tPlan('tierBudget'),
            tierMidrange: tPlan('tierMidrange'),
            tierPremium: tPlan('tierPremium'),
            transportModeLabel: tPlan('transportModeLabel'),
            transportMixed: tPlan('transportMixed'),
            transportDedicated4x4: tPlan('transportDedicated4x4'),
            transportRegional: tPlan('transportRegional'),
            includeGuideLabel: tPlan('includeGuideLabel'),
            estimateOnlyBadge: tPlan('estimateOnlyBadge'),
            perPersonTotalLabel: tPlan('perPersonTotalLabel'),
            groupTotalLabel: tPlan('groupTotalLabel'),
            accommodationEstimateLabel: tPlan('accommodationEstimateLabel'),
            transportEstimateLabel: tPlan('transportEstimateLabel'),
            foodEstimateLabel: tPlan('foodEstimateLabel'),
            guideActivitiesEstimateLabel: tPlan('guideActivitiesEstimateLabel'),
            dailyScheduleHeading: tPlan('dailyScheduleHeading'),
            dayLabel: tPlan('dayLabel'),
            overnightBaseLabel: tPlan('overnightBaseLabel'),
            targetElevationLabel: tPlan('targetElevationLabel'),
            stageDistanceLabel: tPlan('stageDistanceLabel'),
            provenanceMeasuredBadge: tPlan('provenanceMeasuredBadge'),
            provenanceEstimateBadge: tPlan('provenanceEstimateBadge'),
            roadAdvisoryLabel: tPlan('roadAdvisoryLabel'),
            lodgingSuggestionLabel: tPlan('lodgingSuggestionLabel'),
            linkedCorridorsHeading: tPlan('linkedCorridorsHeading'),
            openOnMap: tPlan('openOnMap'),
            downloadGpx: tPlan('downloadGpx'),
            viewFullItineraryPage: tPlan('viewFullItineraryPage'),
            connectedBusinessesHeading: tPlan('connectedBusinessesHeading'),
            sampleBusinessBadge: tPlan('sampleBusinessBadge'),
            printBtn: tPlan('printBtn'),
            shareBtn: tPlan('shareBtn'),
            copiedNotice: tPlan('copiedNotice'),
          }}
        />
      </section>

      {/* Seasonal Destination Guidance Matrix (Master Prompt Section 6D) */}
      <section className="mt-16 border-t border-gofa-hair pt-12">
        <h2 className="font-display text-2xl font-normal text-gofa-ink sm:text-3xl">
          {tPlan('seasonalGuideHeading')}
        </h2>
        <p className="mt-2 max-w-2xl text-sm text-gofa-slate">
          {tPlan('seasonalGuideSub')}
        </p>

        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {GOFA_SEASONAL_GUIDES.map((season) => (
            <div
              key={season.key}
              className="print-break-inside-avoid flex flex-col justify-between border border-gofa-hair bg-gofa-paper p-6"
            >
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-gofa-terracotta">
                  {tField(season.monthsLabel, typedLocale)}
                </p>
                <h3 className="mt-2 font-display text-xl font-normal text-gofa-ink">
                  {tField(season.title, typedLocale)}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-gofa-slate">
                  {tField(season.weatherAndTerrainSummary, typedLocale)}
                </p>
              </div>
              <div className="mt-4 border-t border-gofa-hair/70 pt-3 text-xs text-gofa-ink">
                <strong>{tPlan('roadAdvisoryLabel')}:</strong>{' '}
                {tField(season.roadAnd4x4Advisory, typedLocale)}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Gateway Access Corridors (Arba Minch AMH, Wolaita Sodo, Jinka BCO) */}
      <section className="mt-16 border-t border-gofa-hair pt-12">
        <h2 className="font-display text-2xl font-normal text-gofa-ink sm:text-3xl">
          {tPlan('gatewayCorridorsHeading')}
        </h2>
        <p className="mt-2 max-w-2xl text-sm text-gofa-slate">
          {tPlan('gatewayCorridorsSub')}
        </p>

        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {GOFA_GATEWAY_CORRIDORS.map((gw) => (
            <div
              key={gw.id}
              className="print-break-inside-avoid border border-gofa-hair bg-gofa-mist/50 p-6"
            >
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-mono font-semibold text-gofa-forest">
                  ≈ {gw.estimatedDistanceKm} km
                </span>
                <span className="bg-amber-900/15 px-2 py-0.5 font-medium text-amber-950">
                  {tPlan('provenanceEstimateBadge')}
                </span>
              </div>
              <h3 className="mt-3 font-display text-xl font-normal text-gofa-ink">
                {tField(gw.originName, typedLocale)}
              </h3>
              <p className="mt-2 text-xs font-semibold text-gofa-terracotta">
                {tField(gw.transportModeLabel, typedLocale)}
              </p>
              <p className="mt-2 text-xs text-gofa-ink">
                {tField(gw.estimatedTravelWindow, typedLocale)}
              </p>
              <p className="mt-3 text-xs leading-relaxed text-gofa-slate">
                {tField(gw.logisticsAdvisory, typedLocale)}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Cross-Link to Practical Visitor Logistics, Cultural Etiquette & Packing Hub */}
      <section className="no-print mt-16 border border-gofa-hair bg-gofa-forest p-8 text-white">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div className="max-w-2xl">
            <h2 className="font-display text-2xl font-normal text-white">
              {tPlan('practicalBannerHeading')}
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-white/85">
              {tPlan('practicalBannerBody')}
            </p>
          </div>
          <div>
            <Link
              href={`/${typedLocale}/practical`}
              className="inline-block bg-white px-5 py-3 text-xs font-semibold text-gofa-forest transition-colors hover:bg-gofa-mist"
            >
              {tPlan('practicalBannerCta')} →
            </Link>
          </div>
        </div>
      </section>
    </main>
  )
}
