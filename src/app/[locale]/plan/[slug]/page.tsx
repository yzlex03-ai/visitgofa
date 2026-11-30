import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getTranslations } from 'next-intl/server'
import {
  GOFA_CURATED_ITINERARIES,
  ILLUSTRATIVE_FX_CONVERSION_CONFIG,
  getItineraryBySlug,
} from '@/data/gofa-itineraries'
import {
  getDestinationBySlug,
  tField,
} from '@/data/gofa-destinations'
import { getBusinessBySlug } from '@/data/gofa-businesses'
import { GOFA_TRAIL_CORRIDORS } from '@/data/gofa-trails'
import { DestinationCard } from '@/components/DestinationCard'
import { ItineraryPrintAndShareBar } from '@/components/ItineraryPrintAndShareBar'
import {
  buildBreadcrumbJsonLd,
  buildCanonicalAlternates,
  buildItineraryJsonLd,
} from '@/lib/schema-org'
import type { AppLocale } from '@/i18n/routing'

export function generateStaticParams() {
  return GOFA_CURATED_ITINERARIES.map((it) => ({ slug: it.slug }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>
}): Promise<Metadata> {
  const { locale, slug } = await params
  const typedLocale = locale as AppLocale
  const itinerary = getItineraryBySlug(slug)
  if (!itinerary) {
    return { title: 'VisitGofa.com' }
  }
  return {
    title: `${tField(itinerary.title, typedLocale)} | VisitGofa.com`,
    description: tField(itinerary.tagline, typedLocale),
    alternates: buildCanonicalAlternates(
      typedLocale,
      `/plan/${itinerary.slug}`,
    ),
  }
}

export default async function ItineraryDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>
}) {
  const { locale, slug } = await params
  const typedLocale = locale as AppLocale
  const itinerary = getItineraryBySlug(slug)

  if (!itinerary) {
    notFound()
  }

  const tBrand = await getTranslations('Brand')
  const tNav = await getTranslations('Nav')
  const tPlan = await getTranslations('Plan')

  const itineraryJsonLd = buildItineraryJsonLd(itinerary, typedLocale)
  const breadcrumbJsonLd = buildBreadcrumbJsonLd(typedLocale, [
    { name: tBrand('name'), path: '' },
    { name: tNav('plan'), path: '/plan' },
    {
      name: tField(itinerary.title, typedLocale),
      path: `/plan/${itinerary.slug}`,
    },
  ])

  const connectedDestinations = itinerary.destinationSlugs
    .map((s) => getDestinationBySlug(s))
    .filter((d): d is NonNullable<typeof d> => Boolean(d))

  const connectedBusinesses = itinerary.relatedBusinessSlugs
    .map((s) => getBusinessBySlug(s))
    .filter((b): b is NonNullable<typeof b> => Boolean(b))

  const linkedCorridors = GOFA_TRAIL_CORRIDORS.filter((c) =>
    itinerary.linkedTrailCorridorSlugs.includes(c.slug),
  )

  return (
    <main>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([itineraryJsonLd, breadcrumbJsonLd]),
        }}
      />

      {/* Hero Header */}
      <section className="border-b border-gofa-hair bg-gofa-forest text-white">
        <div className="mx-auto max-w-7xl px-6 py-16 md:py-20">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <Link
              href={`/${typedLocale}/plan`}
              className="no-print inline-block text-xs font-semibold uppercase tracking-wider text-white/80 hover:text-white"
            >
              ← {tPlan('backToPlanner')}
            </Link>

            <ItineraryPrintAndShareBar
              sharePath={`/${typedLocale}/plan/${itinerary.slug}`}
              shareTitle={tField(itinerary.title, typedLocale)}
              labels={{
                printBtn: tPlan('printBtn'),
                shareBtn: tPlan('shareBtn'),
                copiedNotice: tPlan('copiedNotice'),
              }}
            />
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-3 text-xs">
            <span className="bg-black/35 px-3 py-1 font-mono font-semibold">
              {itinerary.durationDays} {tPlan('durationDaysLabel')} ·{' '}
              {itinerary.totalEstimatedDistanceKm} km
            </span>
            <span className="bg-black/35 px-3 py-1">
              {tField(itinerary.elevationRangeLabel, typedLocale)}
            </span>
            <span className="bg-amber-900/90 px-3 py-1 font-semibold text-amber-100">
              {tPlan('estimateOnlyBadge')}
            </span>
          </div>

          <h1 className="mt-4 max-w-4xl font-display text-4xl font-normal leading-tight sm:text-5xl">
            {tField(itinerary.title, typedLocale)}
          </h1>
          <p className="mt-4 max-w-2xl text-lg text-white/90">
            {tField(itinerary.tagline, typedLocale)}
          </p>
        </div>
      </section>

      {/* Telemetry & Disclosed Estimate Strip */}
      <section className="border-b border-gofa-hair bg-gofa-mist">
        <div className="mx-auto grid max-w-7xl gap-6 px-6 py-7 sm:grid-cols-2 md:grid-cols-4">
          <div>
            <p className="text-xs text-gofa-slate">{tPlan('startEndHubLabel')}</p>
            <p className="mt-1 text-sm font-semibold text-gofa-ink">
              {tField(itinerary.startHub, typedLocale)} →{' '}
              {tField(itinerary.endHub, typedLocale)}
            </p>
          </div>
          <div>
            <p className="text-xs text-gofa-slate">
              {tPlan('elevationRangeLabel')}
            </p>
            <p className="mt-1 font-mono text-sm font-semibold text-gofa-ink">
              {tField(itinerary.elevationRangeLabel, typedLocale)}
            </p>
          </div>
          <div>
            <p className="text-xs text-gofa-slate">
              {tPlan('perPersonTotalLabel')} ({tPlan('estimateOnlyBadge')})
            </p>
            <p className="mt-1 font-mono text-sm font-semibold text-gofa-ink">
              ETB{' '}
              {itinerary.illustrativeDefaultBudget.estimatedPerPersonEtb.toLocaleString()}{' '}
              (≈ USD ${itinerary.illustrativeDefaultBudget.estimatedPerPersonUsd})
            </p>
          </div>
          <div>
            <p className="text-xs text-gofa-slate">{tPlan('fxDisclosureShort')}</p>
            <p className="mt-1 font-mono text-xs text-gofa-ink">
              1 USD = {ILLUSTRATIVE_FX_CONVERSION_CONFIG.etbPerUsd} ETB (
              {ILLUSTRATIVE_FX_CONVERSION_CONFIG.configuredAtDate})
            </p>
          </div>
        </div>
      </section>

      {/* Main Content: Printable Day-by-Day Stages + Logistics/Safety Sidebar */}
      <section className="mx-auto grid max-w-7xl gap-12 px-6 py-16 lg:grid-cols-12">
        <div className="space-y-8 lg:col-span-8">
          <div>
            <h2 className="font-display text-2xl font-normal text-gofa-ink sm:text-3xl">
              {tPlan('dailyScheduleHeading')}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-gofa-slate">
              {tField(itinerary.summary, typedLocale)}
            </p>
          </div>

          <div className="space-y-6">
            {itinerary.dailyStages.map((stage) => (
              <article
                key={stage.dayNumber}
                className="print-break-inside-avoid border border-gofa-hair bg-gofa-paper p-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gofa-hair/70 pb-3 text-xs">
                  <span className="bg-gofa-forest px-2.5 py-1 font-mono font-semibold text-white">
                    {tPlan('dayLabel')} {stage.dayNumber}
                  </span>

                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-gofa-ink">
                      {stage.stageDistanceKm} km · {stage.targetElevationMeters}m
                    </span>
                    <span
                      className={
                        stage.distanceProvenance === 'corridor_measured'
                          ? 'bg-emerald-900/15 px-2.5 py-0.5 font-semibold text-emerald-900'
                          : 'bg-amber-900/15 px-2.5 py-0.5 font-semibold text-amber-950'
                      }
                    >
                      {stage.distanceProvenance === 'corridor_measured'
                        ? tPlan('provenanceMeasuredBadge')
                        : tPlan('provenanceEstimateBadge')}
                    </span>
                  </div>
                </div>

                <h3 className="mt-3 font-display text-2xl font-normal text-gofa-ink">
                  {tField(stage.stageTitle, typedLocale)}
                </h3>

                <dl className="mt-4 grid gap-4 text-xs sm:grid-cols-3">
                  <div>
                    <dt className="text-gofa-slate">
                      {tPlan('overnightBaseLabel')}
                    </dt>
                    <dd className="mt-0.5 font-semibold text-gofa-ink">
                      {tField(stage.overnightBase, typedLocale)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-gofa-slate">
                      {tPlan('travelDurationLabel')}
                    </dt>
                    <dd className="mt-0.5 font-medium text-gofa-ink">
                      {tField(stage.estimatedTravelDuration, typedLocale)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-gofa-slate">
                      {tPlan('lodgingSuggestionLabel')}
                    </dt>
                    <dd className="mt-0.5 font-medium text-gofa-ink">
                      {tField(stage.accommodationRecommendation, typedLocale)}
                    </dd>
                  </div>
                </dl>

                <ul className="mt-4 space-y-2 border-t border-gofa-hair/60 pt-3 text-sm text-gofa-slate">
                  {stage.activities.map((act, idx) => (
                    <li key={idx} className="flex items-start gap-2.5">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 bg-gofa-emerald" />
                      <span>{tField(act, typedLocale)}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-4 border-l-2 border-gofa-terracotta bg-gofa-mist/60 px-3.5 py-2.5 text-xs text-gofa-ink">
                  <strong>{tPlan('roadAdvisoryLabel')}:</strong>{' '}
                  {tField(stage.roadAndTrailConditionNote, typedLocale)}
                </div>
              </article>
            ))}
          </div>
        </div>

        {/* Right Sidebar: Seasonal Guidance, Safety, GPX Corridors & Sample Businesses */}
        <aside className="space-y-8 lg:col-span-4">
          <div className="print-break-inside-avoid border border-amber-700/40 bg-amber-50/70 p-5 text-xs leading-relaxed text-amber-950">
            <p className="font-semibold">{tPlan('estimateOnlyBadge')}</p>
            <p className="mt-1">
              {tField(
                itinerary.illustrativeDefaultBudget
                  .provenanceAndEstimateDisclaimer,
                typedLocale,
              )}
            </p>
          </div>

          <div className="print-break-inside-avoid border border-gofa-hair bg-gofa-mist/60 p-6">
            <h3 className="font-display text-xl font-normal text-gofa-forest">
              {tPlan('seasonalGuideHeading')}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-gofa-ink">
              {tField(itinerary.bestSeasonSummary, typedLocale)}
            </p>
            <p className="mt-4 border-t border-gofa-hair/70 pt-3 text-xs leading-relaxed text-gofa-slate">
              <strong>{tPlan('safetyGuidanceLabel')}:</strong>{' '}
              {tField(itinerary.safetyAndLogisticsGuidance, typedLocale)}
            </p>
          </div>

          {linkedCorridors.length > 0 && (
            <div className="print-break-inside-avoid border border-gofa-hair bg-gofa-paper p-6">
              <h3 className="font-display text-xl font-normal text-gofa-ink">
                {tPlan('linkedCorridorsHeading')}
              </h3>
              <ul className="mt-4 space-y-3 text-xs">
                {linkedCorridors.map((corridor) => (
                  <li
                    key={corridor.slug}
                    className="border-b border-gofa-hair/60 pb-3 last:border-b-0 last:pb-0"
                  >
                    <p className="font-semibold text-gofa-ink">
                      {tField(corridor.name, typedLocale)}
                    </p>
                    <p className="mt-0.5 font-mono text-gofa-slate">
                      {corridor.distanceKm} km · +{corridor.ascentMeters}m
                    </p>
                    <div className="no-print mt-2 flex flex-wrap gap-3">
                      <a
                        href={`/api/trails/${corridor.slug}/gpx`}
                        download={`${corridor.slug}.gpx`}
                        className="font-semibold text-gofa-forest hover:underline"
                      >
                        ↓ {tPlan('downloadGpx')} (.gpx)
                      </a>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {connectedBusinesses.length > 0 && (
            <div className="print-break-inside-avoid border border-gofa-hair bg-gofa-paper p-6">
              <h3 className="font-display text-xl font-normal text-gofa-ink">
                {tPlan('connectedBusinessesHeading')}
              </h3>
              <ul className="mt-4 space-y-3 text-xs">
                {connectedBusinesses.map((biz) => (
                  <li
                    key={biz.slug}
                    className="flex items-center justify-between gap-2 border-b border-gofa-hair/60 pb-2.5 last:border-b-0 last:pb-0"
                  >
                    <Link
                      href={`/${typedLocale}/directory/${biz.slug}`}
                      className="font-semibold text-gofa-ink hover:text-gofa-forest hover:underline"
                    >
                      {tField(biz.name, typedLocale)}
                    </Link>
                    <span className="shrink-0 bg-amber-900/15 px-2 py-0.5 font-medium text-amber-950">
                      {tPlan('sampleBusinessBadge')}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </aside>
      </section>

      {/* Connected Destinations Grid */}
      {connectedDestinations.length > 0 && (
        <section className="no-print border-t border-gofa-hair bg-gofa-mist/50 py-16">
          <div className="mx-auto max-w-7xl px-6">
            <h2 className="font-display text-2xl font-normal text-gofa-ink sm:text-3xl">
              {tPlan('connectedDestinationsHeading')}
            </h2>
            <div className="mt-8 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
              {connectedDestinations.map((dest) => (
                <DestinationCard
                  key={dest.slug}
                  destination={dest}
                  locale={typedLocale}
                />
              ))}
            </div>
          </div>
        </section>
      )}
    </main>
  )
}
