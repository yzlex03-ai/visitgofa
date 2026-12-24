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
  PLANNER_DESTINATIONS,
  getDestinationBySlug,
  tField,
} from '@/data/gofa-destinations'
import {
  GOFA_BUSINESSES,
  getBusinessBySlug,
} from '@/data/gofa-businesses'
import { GOFA_TRAIL_CORRIDORS } from '@/data/gofa-trails'
import { ItineraryPrintAndShareBar } from './ItineraryPrintAndShareBar'
import { activityOptions, tripPath, type TripPlan } from '@/lib/trip-plan'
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
  roadAdvisoryLabel: string
  lodgingSuggestionLabel: string
  linkedCorridorsHeading: string
  openOnMap: string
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
  initialPlan,
}: {
  locale: AppLocale
  labels: ItineraryBuilderLabels
  initialPlan: TripPlan
}) {
  const [activeMode, setActiveMode] = useState(initialPlan.mode)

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

  const [customDays, setCustomDays] = useState(initialPlan.days)
  const [partySize, setPartySize] = useState(initialPlan.party)
  const [comfortTier, setComfortTier] = useState(initialPlan.tier)
  const [transportMode, setTransportMode] = useState(initialPlan.transport)
  const [includeLocalGuide, setIncludeLocalGuide] = useState(initialPlan.guide)
  const [customDestSlugs, setCustomDestSlugs] = useState(initialPlan.stops)
  const [selectedActivityKeys, setSelectedActivityKeys] = useState(initialPlan.activities)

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
    return GOFA_TRAIL_CORRIDORS.filter(corridor =>
      corridor.areas.every(slug => customDestSlugs.includes(slug)),
    )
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
        PLANNER_DESTINATIONS[0]
      return {
        dayNumber: idx + 1,
        stageTitle: {
          en: `Day ${idx + 1}: ${dest.title.en}`,
          am: `ቀን ${idx + 1}፦ ${dest.title.am}`,
        },
        overnightBase: dest.woreda,
        destinationSlugs: [dest.slug],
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

  const sharePath = tripPath(locale, {
    mode: activeMode,
    days: effectiveDays,
    party: partySize,
    tier: comfortTier,
    transport: transportMode,
    guide: includeLocalGuide,
    stops: customDestSlugs,
    activities: selectedActivityKeys,
  })

  return (
    <div className="space-y-12">
      {/* Top Route Selector & Print/Share Action Bar */}
      <section
        aria-label={labels.modeSelectHeading}
        className="border border-gofa-hair bg-gofa-mist p-3 sm:p-6"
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
            key={sharePath}
            sharePath={sharePath}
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
        <section className="no-print space-y-6 border border-gofa-emerald bg-gofa-paper p-3 sm:p-6">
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
                {PLANNER_DESTINATIONS.map((dest) => {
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
                      {tField(dest.title, locale)}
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
                {activityOptions.map((act) => {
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
          <div className="border border-gofa-hair bg-gofa-paper p-3 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="bg-gofa-forest px-3 py-1 font-semibold text-white">
                {effectiveDays} {labels.durationDaysLabel}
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

            {activeMode === 'custom' && (
              <ol className="mt-4 list-inside list-decimal space-y-1 text-sm text-gofa-ink">
                {activeDestinations.map(dest => (
                  <li key={dest.slug}>
                    <Link className="underline underline-offset-4" href={`/${locale}/destinations/${dest.slug}`}>
                      {tField(dest.title, locale)}
                    </Link>
                  </li>
                ))}
              </ol>
            )}
            {activeMode === 'custom' && selectedActivityKeys.length > 0 && (
              <p className="mt-3 text-sm text-gofa-ink">
                <strong>{labels.selectActivitiesLabel}</strong>{' '}
                {activityOptions
                  .filter(option => selectedActivityKeys.includes(option.key))
                  .map(option => tField(option.label, locale))
                  .join(locale === 'am' ? '፣ ' : ', ')}
              </p>
            )}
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

          {activeCorridors.length > 0 && (
            <div className="print-break-inside-avoid border border-gofa-hair bg-gofa-mist/60 p-3 sm:p-6">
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
                  <p key={corridor.slug} className="border border-gofa-hair bg-gofa-paper p-4 text-xs font-semibold">
                    {tField(corridor.name, locale)}
                  </p>
                ))}
              </div>
            </div>
          )}

          <div className="space-y-5">
            <h3 className="font-display text-2xl font-normal text-gofa-ink">
              {labels.dailyScheduleHeading}
            </h3>

            {customDailyStages.map((stage) => (
              <article
                key={stage.dayNumber}
                className="print-break-inside-avoid border border-gofa-hair bg-gofa-paper p-3 sm:p-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gofa-hair/70 pb-3 text-xs">
                  <span className="bg-gofa-forest px-2.5 py-1 font-mono font-semibold text-white">
                    {labels.dayLabel} {stage.dayNumber}
                  </span>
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
          <div className="print-break-inside-avoid border border-gofa-hair bg-gofa-paper p-3 sm:p-6">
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
                    onFocus={event => event.currentTarget.select()}
                    min={1}
                    max={21}
                    value={effectiveDays}
                    onChange={(e) => {
                      setActiveMode('custom')
                      setCustomDays(Math.min(21, Math.max(1, Math.trunc(Number(e.target.value)))))
                    }}
                    className="mt-1 w-full border border-gofa-hair bg-gofa-paper px-3 py-2 font-mono text-sm text-gofa-ink focus:border-gofa-emerald focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gofa-emerald"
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
                    onFocus={event => event.currentTarget.select()}
                    min={1}
                    max={30}
                    value={partySize}
                    onChange={(e) => setPartySize(Math.min(30, Math.max(1, Math.trunc(Number(e.target.value)))))}
                    className="mt-1 w-full border border-gofa-hair bg-gofa-paper px-3 py-2 font-mono text-sm text-gofa-ink focus:border-gofa-emerald focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gofa-emerald"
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
                  className="mt-1 w-full border border-gofa-hair bg-gofa-paper px-3 py-2 text-xs text-gofa-ink focus:border-gofa-emerald focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gofa-emerald"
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
                  className="mt-1 w-full border border-gofa-hair bg-gofa-paper px-3 py-2 text-xs text-gofa-ink focus:border-gofa-emerald focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gofa-emerald"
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
              <div className="grid gap-4 bg-gofa-forest p-3 text-white sm:grid-cols-2 sm:p-4">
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
                <div className="flex flex-wrap items-center justify-between gap-x-2 pt-2">
                  <dt className="text-gofa-slate">
                    {labels.accommodationEstimateLabel}
                  </dt>
                  <dd className="font-mono font-semibold text-gofa-ink">
                    ETB{' '}
                    {budgetBreakdown.categoriesEtb.accommodationEtb.toLocaleString()}{' '}
                    (≈ ${budgetBreakdown.categoriesUsd.accommodationUsd})
                  </dd>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-x-2 pt-2">
                  <dt className="text-gofa-slate">
                    {labels.transportEstimateLabel}
                  </dt>
                  <dd className="font-mono font-semibold text-gofa-ink">
                    ETB{' '}
                    {budgetBreakdown.categoriesEtb.transportationEtb.toLocaleString()}{' '}
                    (≈ ${budgetBreakdown.categoriesUsd.transportationUsd})
                  </dd>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-x-2 pt-2">
                  <dt className="text-gofa-slate">{labels.foodEstimateLabel}</dt>
                  <dd className="font-mono font-semibold text-gofa-ink">
                    ETB{' '}
                    {budgetBreakdown.categoriesEtb.foodAndCoffeeEtb.toLocaleString()}{' '}
                    (≈ ${budgetBreakdown.categoriesUsd.foodAndCoffeeUsd})
                  </dd>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-x-2 pt-2">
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
            <div className="print-break-inside-avoid border border-gofa-hair bg-gofa-mist/50 p-3 sm:p-6">
              <h3 className="font-display text-xl font-normal text-gofa-forest">
                {labels.connectedBusinessesHeading}
              </h3>
              <ul className="mt-4 space-y-3 text-xs">
                {activeBusinesses.map((biz) => (
                  <li
                    key={biz.slug}
                    className="flex flex-wrap items-center justify-between gap-2 border-b border-gofa-hair/60 pb-2.5 last:border-b-0 last:pb-0"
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
                    <span className="bg-amber-900/15 px-2 py-0.5 font-medium text-amber-950">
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
