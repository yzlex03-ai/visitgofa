'use client'

import React, { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import {
  GOFA_PACKING_CHECKLIST,
  GOFA_PRACTICAL_FAQS,
  GOFA_PRACTICAL_GUIDES,
  type PackingClimateZone,
  type PracticalGuideTopic,
} from '@/data/gofa-practical'
import {
  getDestinationBySlug,
  tField,
} from '@/data/gofa-destinations'
import type { AppLocale } from '@/i18n/routing'

export interface PracticalExplorerLabels {
  filterTopicLabel: string
  topicAll: string
  topicTransport: string
  topicAltitude: string
  topicEtiquette: string
  topicMoney: string
  topicPacking: string
  topicBureau: string
  readTimeUnit: string
  keyTakeawaysHeading: string
  safetyEtiquetteCalloutLabel: string
  relatedDestinationsLabel: string
  packingSectionHeading: string
  packingSectionSub: string
  zoneAll: string
  zoneHighland: string
  zoneSavanna: string
  priorityEssential: string
  priorityRecommended: string
  packedProgressLabel: string
  resetChecklistBtn: string
  faqSectionHeading: string
  faqSectionSub: string
  askAssistantAboutFaq: string
}

const TOPIC_ORDER: Array<PracticalGuideTopic | 'all'> = [
  'all',
  'transport_and_roads',
  'altitude_and_health',
  'cultural_etiquette',
  'money_and_connectivity',
  'packing_and_gear',
  'bureau_and_safety',
]

const STORAGE_KEY = 'visitgofa_packing_checked_v1'

export function PracticalLogisticsExplorer({
  locale,
  labels,
  initialTopic = 'all',
}: {
  locale: AppLocale
  labels: PracticalExplorerLabels
  initialTopic?: PracticalGuideTopic | 'all'
}) {
  const [activeTopic, setActiveTopic] = useState<PracticalGuideTopic | 'all'>(
    initialTopic,
  )
  const [activeZone, setActiveZone] = useState<PackingClimateZone | 'all'>('all')
  const [checkedItemIds, setCheckedItemIds] = useState<string[]>([])

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY)
      if (saved) {
        const parsed = JSON.parse(saved)
        if (Array.isArray(parsed)) {
          setCheckedItemIds(parsed.filter((x) => typeof x === 'string'))
        }
      }
    } catch {
      // Ignore storage errors in restricted environments
    }
  }, [])

  const togglePackingItem = (id: string) => {
    setCheckedItemIds((prev) => {
      const next = prev.includes(id)
        ? prev.filter((item) => item !== id)
        : [...prev, id]
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
      } catch {
        // Ignore storage write errors
      }
      return next
    })
  }

  const resetChecklist = () => {
    setCheckedItemIds([])
    try {
      window.localStorage.removeItem(STORAGE_KEY)
    } catch {
      // Ignore storage errors
    }
  }

  const getTopicLabel = (topic: PracticalGuideTopic | 'all'): string => {
    switch (topic) {
      case 'all':
        return labels.topicAll
      case 'transport_and_roads':
        return labels.topicTransport
      case 'altitude_and_health':
        return labels.topicAltitude
      case 'cultural_etiquette':
        return labels.topicEtiquette
      case 'money_and_connectivity':
        return labels.topicMoney
      case 'packing_and_gear':
        return labels.topicPacking
      case 'bureau_and_safety':
        return labels.topicBureau
      default:
        return topic
    }
  }

  const filteredGuides = useMemo(() => {
    return GOFA_PRACTICAL_GUIDES.filter(
      (g) => activeTopic === 'all' || g.topic === activeTopic,
    )
  }, [activeTopic])

  const filteredPackingItems = useMemo(() => {
    return GOFA_PACKING_CHECKLIST.filter(
      (item) =>
        activeZone === 'all' ||
        item.zone === activeZone ||
        item.zone === 'all_zones',
    )
  }, [activeZone])

  const filteredFaqs = useMemo(() => {
    return GOFA_PRACTICAL_FAQS.filter(
      (faq) => activeTopic === 'all' || faq.topic === activeTopic,
    )
  }, [activeTopic])

  const getZoneBadgeLabel = (zone: PackingClimateZone): string => {
    if (zone === 'highland_cloud_forest') return labels.zoneHighland
    if (zone === 'maze_savanna') return labels.zoneSavanna
    return labels.zoneAll
  }

  return (
    <div className="space-y-16">
      {/* Topic Filter Bar */}
      <div className="border border-gofa-hair bg-gofa-mist/70 p-5">
        <span className="block text-xs font-semibold uppercase tracking-wider text-gofa-forest">
          {labels.filterTopicLabel}
        </span>
        <div className="mt-3 flex flex-wrap gap-2">
          {TOPIC_ORDER.map((topic) => (
            <button
              key={topic}
              type="button"
              aria-pressed={activeTopic === topic}
              onClick={() => setActiveTopic(topic)}
              className={
                activeTopic === topic
                  ? 'bg-gofa-forest px-3.5 py-2 text-xs font-semibold text-white'
                  : 'border border-gofa-hair bg-gofa-paper px-3.5 py-2 text-xs font-medium text-gofa-ink hover:border-gofa-emerald'
              }
            >
              {getTopicLabel(topic)}
            </button>
          ))}
        </div>
      </div>

      {/* Practical Logistics & Cultural Etiquette Guide Cards */}
      <div className="space-y-10">
        {filteredGuides.map((guide) => {
          const connectedDestinations = guide.relatedDestinationSlugs
            .map((s) => getDestinationBySlug(s))
            .filter((d): d is NonNullable<typeof d> => Boolean(d))

          return (
            <article
              key={guide.slug}
              id={guide.slug}
              tabIndex={-1}
              className="scroll-mt-36 border border-gofa-hair bg-gofa-paper p-6 sm:p-8"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gofa-hair pb-4 text-xs">
                <span className="bg-gofa-forest px-3 py-1 font-semibold uppercase tracking-wider text-white">
                  {getTopicLabel(guide.topic)}
                </span>
                <span className="font-mono text-gofa-slate">
                  {guide.readTimeMinutes} {labels.readTimeUnit}
                </span>
              </div>

              <h2 className="mt-4 font-display text-2xl font-normal text-gofa-ink sm:text-3xl">
                {tField(guide.title, locale)}
              </h2>
              <p className="mt-3 text-base leading-relaxed text-gofa-slate">
                {tField(guide.summary, locale)}
              </p>

              {/* Key Takeaways Box */}
              <div className="mt-6 border border-gofa-hair bg-gofa-mist/50 p-5">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-gofa-forest">
                  {labels.keyTakeawaysHeading}
                </h3>
                <ul className="mt-3 space-y-2 text-sm text-gofa-ink">
                  {guide.keyTakeaways.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2.5">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 bg-gofa-emerald" />
                      <span>{tField(item, locale)}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Detailed Subsections */}
              <div className="mt-6 grid gap-6 md:grid-cols-2">
                {guide.detailedSections.map((sec, idx) => (
                  <div
                    key={idx}
                    className="border-l-2 border-gofa-emerald pl-4"
                  >
                    <h4 className="font-display text-lg font-normal text-gofa-ink">
                      {tField(sec.heading, locale)}
                    </h4>
                    <p className="mt-2 text-sm leading-relaxed text-gofa-slate">
                      {tField(sec.body, locale)}
                    </p>
                  </div>
                ))}
              </div>

              {/* Safety or Cultural Etiquette Callout */}
              <div className="mt-6 border border-amber-800/30 bg-amber-900/10 p-4 text-xs leading-relaxed text-amber-950">
                <strong className="font-semibold uppercase tracking-wider text-gofa-terracotta">
                  {labels.safetyEtiquetteCalloutLabel}:
                </strong>{' '}
                {tField(guide.safetyOrEtiquetteCallout, locale)}
              </div>

              {/* Connected Destinations */}
              {connectedDestinations.length > 0 && (
                <div className="mt-6 flex flex-wrap items-center gap-2 border-t border-gofa-hair pt-4 text-xs">
                  <span className="font-semibold text-gofa-slate">
                    {labels.relatedDestinationsLabel}:
                  </span>
                  {connectedDestinations.map((dest) => (
                    <Link
                      key={dest.slug}
                      href={`/${locale}/destinations/${dest.slug}`}
                      className="border border-gofa-hair bg-gofa-mist px-2.5 py-1 font-medium text-gofa-forest hover:border-gofa-emerald"
                    >
                      {tField(dest.title, locale)} →
                    </Link>
                  ))}
                </div>
              )}
            </article>
          )
        })}
      </div>

      {/* Interactive Dual-Zone Packing Checklist */}
      <section className="border-t border-gofa-hair pt-12">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-normal text-gofa-ink sm:text-3xl">
              {labels.packingSectionHeading}
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-gofa-slate">
              {labels.packingSectionSub}
            </p>
          </div>

          <div className="flex items-center gap-3 text-xs">
            <span className="bg-gofa-mist px-3 py-1.5 font-mono font-semibold text-gofa-forest">
              {labels.packedProgressLabel}: {checkedItemIds.length} /{' '}
              {GOFA_PACKING_CHECKLIST.length}
            </span>
            {checkedItemIds.length > 0 && (
              <button
                type="button"
                onClick={resetChecklist}
                className="border border-gofa-hair bg-gofa-paper px-3 py-1.5 font-semibold text-gofa-terracotta hover:border-gofa-terracotta"
              >
                {labels.resetChecklistBtn}
              </button>
            )}
          </div>
        </div>

        {/* Climate Zone Filter Buttons */}
        <div className="mt-6 flex flex-wrap gap-2">
          {(
            [
              { key: 'all', label: labels.zoneAll },
              { key: 'highland_cloud_forest', label: labels.zoneHighland },
              { key: 'maze_savanna', label: labels.zoneSavanna },
            ] as const
          ).map((z) => (
            <button
              key={z.key}
              type="button"
              aria-pressed={activeZone === z.key}
              onClick={() => setActiveZone(z.key)}
              className={
                activeZone === z.key
                  ? 'bg-gofa-emerald px-3.5 py-1.5 text-xs font-semibold text-white'
                  : 'border border-gofa-hair bg-gofa-paper px-3.5 py-1.5 text-xs font-medium text-gofa-ink hover:border-gofa-emerald'
              }
            >
              {z.label}
            </button>
          ))}
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {filteredPackingItems.map((item) => {
            const isChecked = checkedItemIds.includes(item.id)
            return (
              <label
                key={item.id}
                className={
                  isChecked
                    ? 'flex cursor-pointer items-start gap-3.5 border border-gofa-emerald bg-emerald-900/10 p-4 transition-colors'
                    : 'flex cursor-pointer items-start gap-3.5 border border-gofa-hair bg-gofa-paper p-4 transition-colors hover:border-gofa-emerald'
                }
              >
                <input
                  type="checkbox"
                  checked={isChecked}
                  onChange={() => togglePackingItem(item.id)}
                  className="mt-1 h-4 w-4 shrink-0 accent-gofa-emerald"
                />
                <div className="flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                    <span className="font-mono uppercase text-gofa-terracotta">
                      {getZoneBadgeLabel(item.zone)}
                    </span>
                    <span
                      className={
                        item.priority === 'essential'
                          ? 'bg-gofa-forest px-2 py-0.5 font-semibold text-white'
                          : 'bg-gofa-mist px-2 py-0.5 font-medium text-gofa-slate'
                      }
                    >
                      {item.priority === 'essential'
                        ? labels.priorityEssential
                        : labels.priorityRecommended}
                    </span>
                  </div>
                  <p
                    className={
                      isChecked
                        ? 'mt-1.5 text-sm font-semibold text-gofa-forest line-through'
                        : 'mt-1.5 text-sm font-semibold text-gofa-ink'
                    }
                  >
                    {tField(item.item, locale)}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-gofa-slate">
                    {tField(item.reason, locale)}
                  </p>
                </div>
              </label>
            )
          })}
        </div>
      </section>

      {/* Bilingual Visitor Planning FAQs */}
      <section className="border-t border-gofa-hair pt-12">
        <h2 className="font-display text-2xl font-normal text-gofa-ink sm:text-3xl">
          {labels.faqSectionHeading}
        </h2>
        <p className="mt-2 max-w-2xl text-sm text-gofa-slate">
          {labels.faqSectionSub}
        </p>

        <div className="mt-6 grid gap-6 md:grid-cols-2">
          {filteredFaqs.map((faq) => {
            const qText = tField(faq.question, locale)
            const aText = tField(faq.answer, locale)
            return (
              <div
                key={faq.id}
                className="flex flex-col justify-between border border-gofa-hair bg-gofa-paper p-6"
              >
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-gofa-terracotta">
                    {getTopicLabel(faq.topic)}
                  </span>
                  <h3 className="mt-2 font-display text-xl font-normal text-gofa-ink">
                    {qText}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-gofa-slate">
                    {aText}
                  </p>
                </div>

                <div className="mt-5 border-t border-gofa-hair/60 pt-3 text-right text-xs">
                  <Link
                    href={`/${locale}/assistant?q=${encodeURIComponent(qText)}`}
                    className="font-semibold text-gofa-forest hover:underline"
                  >
                    {labels.askAssistantAboutFaq} →
                  </Link>
                </div>
              </div>
            )
          })}
        </div>
      </section>
    </div>
  )
}
