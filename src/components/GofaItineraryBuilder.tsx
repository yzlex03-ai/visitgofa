'use client'

import React, { useMemo, useState } from 'react'
import Link from 'next/link'
import {
  GOFA_CURATED_ITINERARIES,
  ILLUSTRATIVE_FX_CONVERSION_CONFIG,
  calculateGofaTripBudget,
  type GofaCuratedItinerary,
  type ItineraryDurationCategory,
  type ItineraryTransportMode,
} from '@/data/gofa-itineraries'
import {
  GOFA_DESTINATIONS,
  getDestinationBySlug,
  tField,
} from '@/data/gofa-destinations'
import {
  GOFA_BUSINESSES,
  getBusinessBySlug,
} from '@/data/gofa-businesses'
import { GOFA_TRAIL_CORRIDORS } from '@/data/gofa-trails'
import { ItineraryPrintAndShareBar } from './ItineraryPrintAndShareBar'
import type { AppLocale } from '@/i18n/routing'

export interface ItineraryBuilderLabels {
  modeSelectHeading: string
  routeTwoDay: string
  routeFourDay: string
  routeSevenDay: string
  routeCustom: string
  customBuilderHeading: string
  customBuilderSub: string
  selectDestinationsLabel: string
  selectActivitiesLabel: string
  budgetEstimatorHeading: string
  budgetEstimatorSub: string
  durationDaysLabel: string
  partySizeLabel: string
  comfortTierLabel: string
  tierBudget: string
  tierMidrange: string
  tierPremium: string
  transportModeLabel: string
  transportMixed: string
  transportDedicated4x4: string
  transportRegional: string
  includeGuideLabel: string
  estimateOnlyBadge: string
  perPersonTotalLabel: string
  groupTotalLabel: string
  accommodationEstimateLabel: string
  transportEstimateLabel: string
  foodEstimateLabel: string
  guideActivitiesEstimateLabel: string
  dailyScheduleHeading: string
  dayLabel: string
  overnightBaseLabel: string
  targetElevationLabel: string
  stageDistanceLabel: string
  provenanceMeasuredBadge: string
  provenanceEstimateBadge: string
  roadAdvisoryLabel: string
  lodgingSuggestionLabel: string
  linkedCorridorsHeading: string
  openOnMap: string
  downloadGpx: string
  viewFullItineraryPage: string
  connectedBusinessesHeading: string
  sampleBusinessBadge: string
  printBtn: string
  shareBtn: string
  copiedNotice: string
}

export function GofaItineraryBuilder({
  locale,
  labels,
  initialDurationCategory = 'four_day',
}: {
  locale: AppLocale
  labels: ItineraryBuilderLabels
  initialDurationCategory?: ItineraryDurationCategory
}) {
  const [activeMode, setActiveMode] = useState<ItineraryDurationCategory>(
    initialDurationCategory,
  )

  const selectedCurated: GofaCuratedItinerary = useMemo(() => {
    if (activeMode === 'custom') {
      return GOFA_CURATED_ITINERARIES[1]
    }
    return (
      GOFA_CURATED_ITINERARIES.find(
        (it) => it.durationCategory === activeMode,
      ) || GOFA_CURATED_ITINERARIES[1]
    )
  }, [activeMode])

  // Editable Trip & Budget Estimator Controls
  const [customDays, setCustomDays] = useState<number>(
    selectedCurated.durationDays,
  )
  const [partySize, setPartySize] = useState<number>(2)
  const [comfortTier, setComfortTier] = useState<
    'budget' | 'midrange' | 'premium'
  >('midrange')
  const [transportMode, setTransportMode] = useState<ItineraryTransportMode>(
    selectedCurated.primaryTransportMode,
  )
  const [includeLocalGuide, setIncludeLocalGuide] = useState<boolean>(true)

  // Custom route builder destination & activity selection
  const [customDestSlugs, setCustomDestSlugs] = useState<string[]>([
    'sawla-highland-skyline-and-market',
    'bulki-and-gezei-gofa-cloud-ridges',
    'oyda-cultural-villages-and-terraces',
  ])
  const [selectedActivityKeys, setSelectedActivityKeys] = useState<string[]>([
    'highland_trekking',
    'dunguze_weaving',
    'buna_coffee',
  ])

  const handleSelectMode = (mode: ItineraryDurationCategory) => {
    setActiveMode(mode)
    if (mode !== 'custom') {
      const match = GOFA_CURATED_ITINERARIES.find(
        (it) => it.durationCategory === mode,
      )
      if (match) {
        setCustomDays(match.durationDays)
        setTransportMode(match.primaryTransportMode)
      }
    }
  }

  const toggleCustomDestination = (slug: string) => {
    setCustomDestSlugs((prev) => {
      if (prev.includes(slug)) {
        return prev.length > 1 ? prev.filter((s) => s !== slug) : prev
      }
      return [...prev, slug]
    })
  }

  const toggleCustomActivity = (actKey: string) => {
    setSelectedActivityKeys((prev) =>
      prev.includes(actKey)
        ? prev.filter((k) => k !== actKey)
        : [...prev, actKey],
    )
  }

  const effectiveDays =
    activeMode === 'custom' ? customDays : selectedCurated.durationDays

  const budgetBreakdown = useMemo(() => {
    return calculateGofaTripBudget({
      durationDays: effectiveDays,
      partySize,
      comfortTier,
      transportMode,
      includeLocalGuide,
    })
  }, [
    effectiveDays,
    partySize,
    comfortTier,
    transportMode,
    includeLocalGuide,
  ])

  const activeDestinations = useMemo(() => {
    const slugs =
      activeMode === 'custom'
        ? customDestSlugs
        : selectedCurated.destinationSlugs
    return slugs
      .map((s) => getDestinationBySlug(s))
      .filter((d): d is NonNullable<typeof d> => Boolean(d))
  }, [activeMode, customDestSlugs, selectedCurated])

  const activeCorridors = useMemo(() => {
    if (activeMode !== 'custom') {
      return GOFA_TRAIL_CORRIDORS.filter((c) =>
        selectedCurated.linkedTrailCorridorSlugs.includes(c.slug),
      )
    }
    return GOFA_TRAIL_CORRIDORS.filter((c) => {
      if (
        customDestSlugs.includes('bulki-and-gezei-gofa-cloud-ridges') &&
        c.slug === 'sawla-to-bulki-cloud-ridge-corridor'
      )
        return true
      if (
        customDestSlugs.includes('oyda-cultural-villages-and-terraces') &&
        c.slug === 'bulki-to-oyda-cultural-terrace-circuit'
      )
        return true
      if (
        customDestSlugs.includes('maze-valley-wildlife-corridor-zala') &&
        c.slug === 'sawla-to-maze-savanna-wildlife-corridor'
      )
        return true
      if (
        customDestSlugs.includes('melo-koza-omo-gorge-escarpment') &&
        c.slug === 'sawla-to-melo-koza-omo-gorge-expedition'
      )
        return true
      return false
    })
  }, [activeMode, customDestSlugs, selectedCurated])

  const activeBusinesses = useMemo(() => {
    if (activeMode !== 'custom') {
      return selectedCurated.relatedBusinessSlugs
        .map((s) => getBusinessBySlug(s))
        .filter((b): b is NonNullable<typeof b> => Boolean(b))
    }
    return GOFA_BUSINESSES.filter((b) =>
      b.relatedDestinationSlugs.some((s) => customDestSlugs.includes(s)),
    ).slice(0, 6)
  }, [activeMode, customDestSlugs, selectedCurated])

  const customDailyStages = useMemo(() => {
    if (activeMode !== 'custom') {
      return selectedCurated.dailyStages
    }
    return Array.from({ length: effectiveDays }, (_, idx) => {
      const dest =
        activeDestinations[idx % activeDestinations.length] ||
        GOFA_DESTINATIONS[0]
      return {
        dayNumber: idx + 1,
        stageTitle: {
          en: `Day ${idx + 1}: ${dest.title.en}`,
          am: `ቀን ${idx + 1}፦ ${dest.title.am}`,
        },
        overnightBase: dest.woreda,
        destinationSlugs: [dest.slug],
        stageDistanceKm:
          dest.distanceFromSawlaKm > 0 ? dest.distanceFromSawlaKm : 12,
        distanceProvenance: 'planning_estimate' as const,
        targetElevationMeters: dest.elevationMeters,
        estimatedTravelDuration: dest.travelTime,
        transportNotes: dest.difficulty,
        roadAndTrailConditionNote:
          dest.practicalTips[0] || {
            en: 'Check local road and trail conditions in Sawla before departure.',
            am: 'ከመነሳትዎ በፊት በሳውላ የመንገድ ሁኔታን ያረጋግጡ።',
          },
        accommodationRecommendation: {
          en: 'Local hotel or guesthouse near destination (see Directory sample listings)',
          am: 'በመዳረሻው አቅራቢያ የሚገኝ ሆቴል ወይም እንግዳ ማረፊያ (የማውጫ ዝርዝሮችን ይመልከቱ)',
        },
        relatedBusinessSlugs: [],
        activities: dest.activities.slice(0, 2),
      }
    })
  }, [activeMode, selectedCurated, effectiveDays, activeDestinations])

  const customActivityOptions = [
    {
      key: 'highland_trekking',
      label: {
        en: 'Highland Cloud-Forest & Bamboo Ridge Trekking',
        am: 'የደጋ ጭጋጋማ ደን እና የቀርከሃ ተራራ የእግር ጉዞ',
      },
    },
    {
      key: 'dunguze_weaving',
      label: {
        en: 'Dunguze Handwoven Textile & Artisan Market Visits',
        am: 'የዱንጉዜ ባህላዊ ሽመና እና የዕደ-ጥበብ ገበያ ጉብኝት',
      },
    },
    {
      key: 'buna_coffee',
      label: {
        en: 'Shade-Grown Forest Coffee, White Honey & Korarima Tasting',
        am: 'የደን ቡና፣ የደጋ ነጭ ማር እና የኮረሪማ ቅምሻ',
      },
    },
    {
      key: 'kawo_heritage',
      label: {
        en: 'Kawo Royal Hilltop & Oral Heritage Walks',
        am: 'የካዎ ነገሥታት ታሪካዊ ተራራ እና የቅርስ ጉብኝት',
      },
    },
    {
      key: 'maze_wildlife',
      label: {
        en: 'Maze Savanna Wildlife & Swayne’s Hartebeest Tracking',
        am: 'የማዜ ሳቫና የዱር እንስሳት እና የስዌይን ቆርኬ ጉብኝት',
      },
    },
  ]

  return (
    <div className="space-y-12">
      {/* Top Route Selector & Print/Share Action Bar */}
      <section
        aria-label={labels.modeSelectHeading}
        className="border border-gofa-hair bg-gofa-mist p-6"
      >
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-gofa-forest">
              {labels.modeSelectHeading}
            </p>
            <div
              role="group"
              aria-label={labels.modeSelectHeading}
              className="mt-2.5 flex flex-wrap gap-2.5"
            >
              {(
                [
                  { id: 'two_day', label: labels.routeTwoDay },
                  { id: 'four_day', label: labels.routeFourDay },
                  { id: 'seven_day', label: labels.routeSevenDay },
                  { id: 'custom', label: labels.routeCustom },
                ] as const
              ).map((tab) => {
                const active = activeMode === tab.id
                return (
                  <button
                    key={tab.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => handleSelectMode(tab.id)}
                    className={
                      active
                        ? 'bg-gofa-forest px-4 py-2.5 text-xs font-semibold text-white'
                        : 'border border-gofa-hair bg-gofa-paper px-4 py-2.5 text-xs font-medium text-gofa-ink transition-colors hover:border-gofa-emerald'
                    }
                  >
                    {tab.label}
                  </button>
                )
              })}
            </div>
          </div>

          <ItineraryPrintAndShareBar
            sharePath={
              activeMode === 'custom'
                ? `/${locale}/plan`
                : `/${locale}/plan/${selectedCurated.slug}`
            }
            shareTitle={
              activeMode === 'custom'
                ? labels.customBuilderHeading
                : tField(selectedCurated.title, locale)
            }
            labels={{
              printBtn: labels.printBtn,
              shareBtn: labels.shareBtn,
              copiedNotice: labels.copiedNotice,
            }}
          />
        </div>
      </section>

      {/* Custom Route Destination & Activity Picker (visible when Custom Route is active) */}
      {activeMode === 'custom' && (
        <section className="no-print space-y-6 border border-gofa-emerald bg-gofa-paper p-6">
          <div>
            <h2 className="font-display text-2xl font-normal text-gofa-ink">
              {labels.customBuilderHeading}
            </h2>
            <p className="mt-1 text-xs text-gofa-slate">
              {labels.customBuilderSub}
            </p>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-gofa-forest">
                {labels.selectDestinationsLabel} ({customDestSlugs.length})
              </p>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {GOFA_DESTINATIONS.map((dest) => {
                  const selected = customDestSlugs.includes(dest.slug)
                  return (
                    <button
                      key={dest.slug}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => toggleCustomDestination(dest.slug)}
                      className={
                        selected
                          ? 'bg-gofa-emerald px-3 py-1.5 text-xs font-semibold text-white'
                          : 'border border-gofa-hair bg-gofa-mist/60 px-3 py-1.5 text-xs text-gofa-ink hover:border-gofa-emerald'
                      }
                    >
                      {selected ? '✓ ' : '+ '}
                      {tField(dest.title, locale)} ({dest.elevationMeters}m)
                    </button>
                  )
                })}
              </div>
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-gofa-forest">
                {labels.selectActivitiesLabel} ({selectedActivityKeys.length})
              </p>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {customActivityOptions.map((act) => {
                  const selected = selectedActivityKeys.includes(act.key)
                  return (
                    <button
                      key={act.key}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => toggleCustomActivity(act.key)}
                      className={
                        selected
                          ? 'bg-gofa-forest px-3 py-1.5 text-xs font-semibold text-white'
                          : 'border border-gofa-hair bg-gofa-mist/60 px-3 py-1.5 text-xs text-gofa-ink hover:border-gofa-emerald'
                      }
                    >
                      {selected ? '✓ ' : '+ '}
                      {tField(act.label, locale)}
                    </button>
                  )
                })}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Main Two-Column Layout: Daily Schedule & Route Visualization (Left) + ETB/USD Budget Estimator (Right) */}
      <div className="grid gap-10 lg:grid-cols-12">
        {/* Left Column: Selected Circuit Summary, Mapped Corridors & Daily Stages */}
        <div className="space-y-8 lg:col-span-7">
          <div className="border border-gofa-hair bg-gofa-paper p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="bg-gofa-forest px-3 py-1 font-semibold text-white">
                {effectiveDays} {labels.durationDaysLabel}
              </span>
              <span className="font-mono text-gofa-slate">
                {activeMode === 'custom'
                  ? `${customDailyStages.reduce((acc, s) => acc + s.stageDistanceKm, 0)} km`
                  : `${selectedCurated.totalEstimatedDistanceKm} km · ${tField(selectedCurated.elevationRangeLabel, locale)}`}
              </span>
            </div>

            <h2 className="mt-4 font-display text-3xl font-normal text-gofa-ink">
              {activeMode === 'custom'
                ? labels.customBuilderHeading
                : tField(selectedCurated.title, locale)}
            </h2>
            <p className="mt-2 text-sm font-medium text-gofa-terracotta">
              {activeMode === 'custom'
                ? labels.customBuilderSub
                : tField(selectedCurated.tagline, locale)}
            </p>
            <p className="mt-3 text-sm leading-relaxed text-gofa-slate">
              {activeMode === 'custom'
                ? tField(
                    ILLUSTRATIVE_FX_CONVERSION_CONFIG.disclosure,
                    locale,
                  )
                : tField(selectedCurated.summary, locale)}
            </p>

            {activeMode !== 'custom' && (
              <div className="no-print mt-5 flex flex-wrap items-center gap-3 border-t border-gofa-hair pt-4 text-xs">
                <Link
                  href={`/${locale}/plan/${selectedCurated.slug}`}
                  className="bg-gofa-emerald px-4 py-2 font-semibold text-white transition-colors hover:bg-gofa-forest"
                >
                  {labels.viewFullItineraryPage} →
                </Link>
                <Link
                  href={`/${locale}/map?place=${selectedCurated.destinationSlugs[0]}`}
                  className="border border-gofa-forest px-4 py-2 font-semibold text-gofa-forest transition-colors hover:bg-gofa-forest hover:text-white"
                >
                  {labels.openOnMap} →
                </Link>
              </div>
            )}
          </div>

          {/* Integrated Map Corridors & GPX Downloads (reuses existing map/GPX architecture) */}
          {activeCorridors.length > 0 && (
            <div className="print-break-inside-avoid border border-gofa-hair bg-gofa-mist/60 p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-display text-xl font-normal text-gofa-forest">
                  {labels.linkedCorridorsHeading}
                </h3>
                <Link
                  href={`/${locale}/map`}
                  className="no-print text-xs font-semibold text-gofa-forest hover:underline"
                >
                  {labels.openOnMap} →
                </Link>
              </div>

              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                {activeCorridors.map((corridor) => (
                  <div
                    key={corridor.slug}
                    className="flex flex-col justify-between border border-gofa-hair bg-gofa-paper p-4 text-xs"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className="px-2 py-0.5 font-mono font-semibold text-white"
                          style={{ backgroundColor: corridor.color }}
                        >
                          {corridor.distanceKm} km · +{corridor.ascentMeters}m
                        </span>
                        <span className="bg-emerald-900/15 px-2 py-0.5 font-medium text-emerald-900">
                          {labels.provenanceMeasuredBadge}
                        </span>
                      </div>
                      <p className="mt-2 font-semibold text-gofa-ink">
                        {tField(corridor.name, locale)}
                      </p>
                      <p className="mt-1 text-gofa-slate">
                        {tField(corridor.durationLabel, locale)}
                      </p>
                    </div>
                    <div className="no-print mt-3 border-t border-gofa-hair/60 pt-2.5">
                      <a
                        href={`/api/trails/${corridor.slug}/gpx`}
                        download={`${corridor.slug}.gpx`}
                        className="font-semibold text-gofa-forest hover:underline"
                      >
                        ↓ {labels.downloadGpx} (.gpx)
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Day-by-Day Schedule Cards with Provenance Badges */}
          <div className="space-y-5">
            <h3 className="font-display text-2xl font-normal text-gofa-ink">
              {labels.dailyScheduleHeading}
            </h3>

            {customDailyStages.map((stage) => (
              <article
                key={stage.dayNumber}
                className="print-break-inside-avoid border border-gofa-hair bg-gofa-paper p-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gofa-hair/70 pb-3 text-xs">
                  <span className="bg-gofa-forest px-2.5 py-1 font-mono font-semibold text-white">
                    {labels.dayLabel} {stage.dayNumber}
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
                        ? labels.provenanceMeasuredBadge
                        : labels.provenanceEstimateBadge}
                    </span>
                  </div>
                </div>

                <h4 className="mt-3 font-display text-xl font-normal text-gofa-ink">
                  {tField(stage.stageTitle, locale)}
                </h4>

                <dl className="mt-3 grid gap-3 text-xs sm:grid-cols-2">
                  <div>
                    <dt className="text-gofa-slate">
                      {labels.overnightBaseLabel}
                    </dt>
                    <dd className="mt-0.5 font-semibold text-gofa-ink">
                      {tField(stage.overnightBase, locale)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-gofa-slate">
                      {labels.lodgingSuggestionLabel}
                    </dt>
                    <dd className="mt-0.5 font-medium text-gofa-ink">
                      {tField(stage.accommodationRecommendation, locale)}
                    </dd>
                  </div>
                </dl>

                <ul className="mt-4 space-y-2 border-t border-gofa-hair/60 pt-3 text-sm text-gofa-slate">
                  {stage.activities.map((act, idx) => (
                    <li key={idx} className="flex items-start gap-2.5">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 bg-gofa-emerald" />
                      <span>{tField(act, locale)}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-4 border-l-2 border-gofa-terracotta bg-gofa-mist/60 px-3.5 py-2.5 text-xs text-gofa-ink">
                  <strong>{labels.roadAdvisoryLabel}:</strong>{' '}
                  {tField(stage.roadAndTrailConditionNote, locale)}
                </div>
              </article>
            ))}
          </div>
        </div>

        {/* Right Column: Interactive ETB & USD Budget Estimator + Connected Sample Directory Services */}
        <aside className="space-y-8 lg:col-span-5">
          <div className="print-break-inside-avoid border border-gofa-hair bg-gofa-paper p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-display text-2xl font-normal text-gofa-ink">
                {labels.budgetEstimatorHeading}
              </h3>
              <span className="bg-amber-900/15 px-2.5 py-1 text-xs font-semibold text-amber-950">
                {labels.estimateOnlyBadge}
              </span>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-gofa-slate">
              {labels.budgetEstimatorSub}
            </p>

            {/* Disclosed Exchange Rate & Non-Binding Estimate Banner (Master Prompt Section 6D) */}
            <div
              role="note"
              className="mt-4 border border-amber-700/40 bg-amber-50/70 p-3.5 text-xs leading-relaxed text-amber-950"
            >
              {tField(ILLUSTRATIVE_FX_CONVERSION_CONFIG.disclosure, locale)}
            </div>

            {/* Interactive Controls */}
            <div className="no-print mt-5 space-y-4 text-xs">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="budget-duration-days"
                    className="block font-semibold text-gofa-ink"
                  >
                    {labels.durationDaysLabel}
                  </label>
                  <input
                    id="budget-duration-days"
                    type="number"
                    min={1}
                    max={21}
                    value={effectiveDays}
                    onChange={(e) => {
                      setActiveMode('custom')
                      setCustomDays(Number(e.target.value))
                    }}
                    className="mt-1 w-full border border-gofa-hair bg-gofa-paper px-3 py-2 font-mono text-sm text-gofa-ink focus:border-gofa-emerald focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="budget-party-size"
                    className="block font-semibold text-gofa-ink"
                  >
                    {labels.partySizeLabel}
                  </label>
                  <input
                    id="budget-party-size"
                    type="number"
                    min={1}
                    max={30}
                    value={partySize}
                    onChange={(e) => setPartySize(Number(e.target.value))}
                    className="mt-1 w-full border border-gofa-hair bg-gofa-paper px-3 py-2 font-mono text-sm text-gofa-ink focus:border-gofa-emerald focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="budget-comfort-tier"
                  className="block font-semibold text-gofa-ink"
                >
                  {labels.comfortTierLabel}
                </label>
                <select
                  id="budget-comfort-tier"
                  value={comfortTier}
                  onChange={(e) =>
                    setComfortTier(
                      e.target.value as 'budget' | 'midrange' | 'premium',
                    )
                  }
                  className="mt-1 w-full border border-gofa-hair bg-gofa-paper px-3 py-2 text-xs text-gofa-ink focus:border-gofa-emerald focus:outline-none"
                >
                  <option value="budget">{labels.tierBudget}</option>
                  <option value="midrange">{labels.tierMidrange}</option>
                  <option value="premium">{labels.tierPremium}</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="budget-transport-mode"
                  className="block font-semibold text-gofa-ink"
                >
                  {labels.transportModeLabel}
                </label>
                <select
                  id="budget-transport-mode"
                  value={transportMode}
                  onChange={(e) =>
                    setTransportMode(e.target.value as ItineraryTransportMode)
                  }
                  className="mt-1 w-full border border-gofa-hair bg-gofa-paper px-3 py-2 text-xs text-gofa-ink focus:border-gofa-emerald focus:outline-none"
                >
                  <option value="mixed_4x4_and_trek">
                    {labels.transportMixed}
                  </option>
                  <option value="dedicated_4x4">
                    {labels.transportDedicated4x4}
                  </option>
                  <option value="regional_and_walk">
                    {labels.transportRegional}
                  </option>
                </select>
              </div>

              <label className="flex cursor-pointer items-center gap-2.5 pt-1 font-medium text-gofa-ink">
                <input
                  type="checkbox"
                  checked={includeLocalGuide}
                  onChange={(e) => setIncludeLocalGuide(e.target.checked)}
                  className="h-4 w-4 accent-gofa-emerald"
                />
                <span>{labels.includeGuideLabel}</span>
              </label>
            </div>

            {/* Dual-Currency ETB & USD Estimate Breakdown Table */}
            <div
              aria-live="polite"
              className="mt-6 border-t border-gofa-hair pt-5 text-xs"
            >
              <div className="grid grid-cols-2 gap-4 bg-gofa-forest p-4 text-white">
                <div>
                  <p className="text-white/80">{labels.perPersonTotalLabel}</p>
                  <p className="mt-1 font-mono text-lg font-semibold">
                    ETB {budgetBreakdown.perPersonEtb.toLocaleString()}
                  </p>
                  <p className="font-mono text-xs text-amber-200">
                    ≈ USD ${budgetBreakdown.perPersonUsd.toLocaleString()}
                  </p>
                </div>
                <div>
                  <p className="text-white/80">
                    {labels.groupTotalLabel} ({budgetBreakdown.inputs.partySize})
                  </p>
                  <p className="mt-1 font-mono text-lg font-semibold">
                    ETB {budgetBreakdown.totalGroupEtb.toLocaleString()}
                  </p>
                  <p className="font-mono text-xs text-amber-200">
                    ≈ USD ${budgetBreakdown.totalGroupUsd.toLocaleString()}
                  </p>
                </div>
              </div>

              <dl className="mt-4 space-y-2.5 divide-y divide-gofa-hair/60">
                <div className="flex items-center justify-between pt-2">
                  <dt className="text-gofa-slate">
                    {labels.accommodationEstimateLabel}
                  </dt>
                  <dd className="font-mono font-semibold text-gofa-ink">
                    ETB{' '}
                    {budgetBreakdown.categoriesEtb.accommodationEtb.toLocaleString()}{' '}
                    (≈ ${budgetBreakdown.categoriesUsd.accommodationUsd})
                  </dd>
                </div>
                <div className="flex items-center justify-between pt-2">
                  <dt className="text-gofa-slate">
                    {labels.transportEstimateLabel}
                  </dt>
                  <dd className="font-mono font-semibold text-gofa-ink">
                    ETB{' '}
                    {budgetBreakdown.categoriesEtb.transportationEtb.toLocaleString()}{' '}
                    (≈ ${budgetBreakdown.categoriesUsd.transportationUsd})
                  </dd>
                </div>
                <div className="flex items-center justify-between pt-2">
                  <dt className="text-gofa-slate">{labels.foodEstimateLabel}</dt>
                  <dd className="font-mono font-semibold text-gofa-ink">
                    ETB{' '}
                    {budgetBreakdown.categoriesEtb.foodAndCoffeeEtb.toLocaleString()}{' '}
                    (≈ ${budgetBreakdown.categoriesUsd.foodAndCoffeeUsd})
                  </dd>
                </div>
                <div className="flex items-center justify-between pt-2">
                  <dt className="text-gofa-slate">
                    {labels.guideActivitiesEstimateLabel}
                  </dt>
                  <dd className="font-mono font-semibold text-gofa-ink">
                    ETB{' '}
                    {budgetBreakdown.categoriesEtb.guideAndActivitiesEtb.toLocaleString()}{' '}
                    (≈ ${budgetBreakdown.categoriesUsd.guideAndActivitiesUsd})
                  </dd>
                </div>
              </dl>
            </div>
          </div>

          {/* Connected Directory Services along this Route */}
          {activeBusinesses.length > 0 && (
            <div className="print-break-inside-avoid border border-gofa-hair bg-gofa-mist/50 p-6">
              <h3 className="font-display text-xl font-normal text-gofa-forest">
                {labels.connectedBusinessesHeading}
              </h3>
              <ul className="mt-4 space-y-3 text-xs">
                {activeBusinesses.map((biz) => (
                  <li
                    key={biz.slug}
                    className="flex items-center justify-between gap-2 border-b border-gofa-hair/60 pb-2.5 last:border-b-0 last:pb-0"
                  >
                    <div>
                      <Link
                        href={`/${locale}/directory/${biz.slug}`}
                        className="font-semibold text-gofa-ink hover:text-gofa-forest hover:underline"
                      >
                        {tField(biz.name, locale)}
                      </Link>
                      <p className="text-gofa-slate">
                        {tField(biz.town, locale)}
                      </p>
                    </div>
                    <span className="shrink-0 bg-amber-900/15 px-2 py-0.5 font-medium text-amber-950">
                      {labels.sampleBusinessBadge}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </aside>
      </div>
    </div>
  )
}
