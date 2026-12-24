'use client'

import React, { useMemo, useState } from 'react'
import Link from 'next/link'
import {
  BUSINESS_CATEGORIES,
  GOFA_BUSINESSES,
  type BusinessType,
  type PriceBand,
} from '@/data/gofa-businesses'
import {
  getDestinationBySlug,
  tField,
} from '@/data/gofa-destinations'
import type { AppLocale } from '@/i18n/routing'

export interface DirectoryExplorerLabels {
  searchLabel: string
  searchPlaceholder: string
  categoryFilterLabel: string
  allCategories: string
  woredaFilterLabel: string
  allWoredas: string
  verificationFilterLabel: string
  allRecords: string
  verifiedOnly: string
  clearFilters: string
  showingCount: string
  noMatchesTitle: string
  noMatchesBody: string
  badgeVerified: string
  badgeSample: string
  badgePending: string
  priceBandLabel: string
  priceBudget: string
  priceMidrange: string
  pricePremium: string
  priceCustom: string
  languagesLabel: string
  locationAreaLabel: string
  relatedDestinationsHeading: string
  viewDetails: string
}

const LANGUAGE_LABELS: Record<'am' | 'en' | 'gof' | 'om', { en: string; am: string }> = {
  am: { en: 'Amharic', am: 'አማርኛ' },
  en: { en: 'English', am: 'እንግሊዝኛ' },
  gof: { en: 'Gofatho', am: 'ጎፋቶ' },
  om: { en: 'Afaan Oromoo', am: 'አፋን ኦሮሞ' },
}

export function BusinessDirectoryExplorer({
  locale,
  labels,
  initialCategory = 'all',
}: {
  locale: AppLocale
  labels: DirectoryExplorerLabels
  initialCategory?: BusinessType | 'all'
}) {
  const [selectedCategory, setSelectedCategory] = useState<BusinessType | 'all'>(
    initialCategory,
  )
  const [selectedWoreda, setSelectedWoreda] = useState<string>('all')
  const [verifiedOnly, setVerifiedOnly] = useState<boolean>(false)
  const [searchQuery, setSearchQuery] = useState<string>('')

  const distinctWoredas = useMemo(() => {
    const map = new Map<string, { en: string; am: string }>()
    for (const biz of GOFA_BUSINESSES) {
      map.set(biz.woreda.en, biz.woreda)
    }
    return Array.from(map.values())
  }, [])

  const priceBandText = (band: PriceBand): string => {
    switch (band) {
      case 'budget':
        return labels.priceBudget
      case 'midrange':
        return labels.priceMidrange
      case 'premium':
        return labels.pricePremium
      case 'custom_quote':
        return labels.priceCustom
    }
  }

  const filteredBusinesses = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return GOFA_BUSINESSES.filter((biz) => {
      if (selectedCategory !== 'all' && biz.businessType !== selectedCategory) {
        return false
      }
      if (selectedWoreda !== 'all' && biz.woreda.en !== selectedWoreda) {
        return false
      }
      if (verifiedOnly && biz.verificationStatus !== 'bureau_verified') {
        return false
      }
      if (!q) return true

      const haystack = [
        biz.name.en,
        biz.name.am,
        biz.town.en,
        biz.town.am,
        biz.woreda.en,
        biz.woreda.am,
        biz.tagline.en,
        biz.tagline.am,
        biz.description.en,
        biz.description.am,
        ...biz.servicesOffered.map((s) => `${s.en} ${s.am}`),
      ]
        .join(' ')
        .toLowerCase()

      return haystack.includes(q)
    })
  }, [selectedCategory, selectedWoreda, verifiedOnly, searchQuery])

  const resetAllFilters = () => {
    setSelectedCategory('all')
    setSelectedWoreda('all')
    setVerifiedOnly(false)
    setSearchQuery('')
  }

  return (
    <div className="space-y-10">
      {/* Filter & Search Control Panel */}
      <section
        aria-label={labels.searchLabel}
        className="space-y-6 border border-gofa-hair bg-gofa-mist p-5 sm:p-6"
      >
        {/* Top Row: Search Input, Woreda Select, Verification Filter */}
        <div className="grid gap-4 md:grid-cols-12">
          <div className="md:col-span-5">
            <label
              htmlFor="directory-search-input"
              className="block text-xs font-semibold uppercase tracking-wider text-gofa-forest"
            >
              {labels.searchLabel}
            </label>
            <input
              id="directory-search-input"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={labels.searchPlaceholder}
              className="mt-1.5 w-full border border-gofa-hair bg-gofa-paper px-3.5 py-2.5 text-sm text-gofa-ink placeholder:text-gofa-slate/70 focus:border-gofa-emerald focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gofa-emerald"
            />
          </div>

          <div className="md:col-span-4">
            <label
              htmlFor="directory-woreda-select"
              className="block text-xs font-semibold uppercase tracking-wider text-gofa-forest"
            >
              {labels.woredaFilterLabel}
            </label>
            <select
              id="directory-woreda-select"
              value={selectedWoreda}
              onChange={(e) => setSelectedWoreda(e.target.value)}
              className="mt-1.5 w-full border border-gofa-hair bg-gofa-paper px-3.5 py-2.5 text-sm text-gofa-ink focus:border-gofa-emerald focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gofa-emerald"
            >
              <option value="all">{labels.allWoredas}</option>
              {distinctWoredas.map((w) => (
                <option key={w.en} value={w.en}>
                  {tField(w, locale)}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3">
            <label
              htmlFor="directory-verification-select"
              className="block text-xs font-semibold uppercase tracking-wider text-gofa-forest"
            >
              {labels.verificationFilterLabel}
            </label>
            <select
              id="directory-verification-select"
              value={verifiedOnly ? 'verified' : 'all'}
              onChange={(e) => setVerifiedOnly(e.target.value === 'verified')}
              className="mt-1.5 w-full border border-gofa-hair bg-gofa-paper px-3.5 py-2.5 text-sm text-gofa-ink focus:border-gofa-emerald focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gofa-emerald"
            >
              <option value="all">{labels.allRecords}</option>
              <option value="verified">{labels.verifiedOnly}</option>
            </select>
          </div>
        </div>

        {/* Category Filter Pills (All 8 Service Categories) */}
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-gofa-forest">
            {labels.categoryFilterLabel}
          </p>
          <div
            role="group"
            aria-label={labels.categoryFilterLabel}
            className="mt-2.5 flex flex-wrap gap-2"
          >
            <button
              type="button"
              aria-pressed={selectedCategory === 'all'}
              onClick={() => setSelectedCategory('all')}
              className={
                selectedCategory === 'all'
                  ? 'bg-gofa-forest px-3.5 py-2 text-xs font-semibold text-white'
                  : 'border border-gofa-hair bg-gofa-paper px-3.5 py-2 text-xs font-medium text-gofa-ink transition-colors hover:border-gofa-emerald'
              }
            >
              {labels.allCategories} ({GOFA_BUSINESSES.length})
            </button>
            {BUSINESS_CATEGORIES.map((cat) => {
              const count = GOFA_BUSINESSES.filter(
                (b) => b.businessType === cat.slug,
              ).length
              const active = selectedCategory === cat.slug
              return (
                <button
                  key={cat.slug}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setSelectedCategory(cat.slug)}
                  className={
                    active
                      ? 'bg-gofa-forest px-3.5 py-2 text-xs font-semibold text-white'
                      : 'border border-gofa-hair bg-gofa-paper px-3.5 py-2 text-xs font-medium text-gofa-ink transition-colors hover:border-gofa-emerald'
                  }
                >
                  {tField(cat.label, locale)} ({count})
                </button>
              )
            })}
          </div>
        </div>

        {/* Status Bar & Reset */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-gofa-hair/80 pt-4 text-xs text-gofa-slate">
          <p aria-live="polite">
            <span className="font-mono font-semibold text-gofa-ink">
              {filteredBusinesses.length}
            </span>{' '}
            / {GOFA_BUSINESSES.length} · {labels.showingCount}
          </p>
          {(selectedCategory !== 'all' ||
            selectedWoreda !== 'all' ||
            verifiedOnly ||
            searchQuery.trim() !== '') && (
            <button
              type="button"
              onClick={resetAllFilters}
              className="font-semibold text-gofa-terracotta underline underline-offset-4 hover:text-gofa-forest"
            >
              {labels.clearFilters}
            </button>
          )}
        </div>
      </section>

      {/* Results Grid or Empty State */}
      {filteredBusinesses.length === 0 ? (
        <div
          role="status"
          className="border border-gofa-hair bg-gofa-paper p-10 text-center"
        >
          <h2 className="font-display text-2xl font-normal text-gofa-ink">
            {labels.noMatchesTitle}
          </h2>
          <p className="mx-auto mt-2 max-w-xl text-sm text-gofa-slate">
            {labels.noMatchesBody}
          </p>
          <button
            type="button"
            onClick={resetAllFilters}
            className="mt-5 bg-gofa-forest px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-gofa-emerald"
          >
            {labels.clearFilters}
          </button>
        </div>
      ) : (
        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {filteredBusinesses.map((biz) => {
            const categoryMeta = BUSINESS_CATEGORIES.find(
              (c) => c.slug === biz.businessType,
            )
            const isVerified =
              biz.recordType === 'verified_partner' &&
              biz.verificationStatus === 'bureau_verified'
            const relatedDests = biz.relatedDestinationSlugs
              .map((s) => getDestinationBySlug(s))
              .filter((d): d is NonNullable<typeof d> => Boolean(d))

            return (
              <article
                key={biz.slug}
                className="flex flex-col justify-between border border-gofa-hair bg-gofa-paper transition-colors hover:border-gofa-emerald"
              >
                <div>
                  {/* Card Header Banner */}
                  <div className="border-b border-gofa-hair bg-gofa-forest p-6 text-white">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="bg-black/35 px-2.5 py-1 font-medium text-white/95">
                        {categoryMeta
                          ? tField(categoryMeta.label, locale)
                          : biz.businessType}
                      </span>

                      {isVerified ? (
                        <span className="bg-emerald-800 px-2.5 py-1 font-semibold text-emerald-100">
                          ✓ {labels.badgeVerified}
                        </span>
                      ) : (
                        <span className="bg-amber-900/90 px-2.5 py-1 font-semibold text-amber-100">
                          {labels.badgeSample}
                        </span>
                      )}
                    </div>

                    <p className="mt-4 text-xs text-white/80">
                      {tField(biz.town, locale)} · {tField(biz.woreda, locale)}
                    </p>
                    <h2 className="mt-1 font-display text-2xl font-normal leading-snug text-white">
                      {tField(biz.name, locale)}
                    </h2>
                  </div>

                  {/* Card Body */}
                  <div className="space-y-4 p-6">
                    <p className="text-xs font-semibold text-gofa-terracotta">
                      {tField(biz.tagline, locale)}
                    </p>
                    <p className="text-sm leading-relaxed text-gofa-slate">
                      {tField(biz.description, locale)}
                    </p>

                    {/* Services Preview */}
                    <ul className="space-y-1.5 border-t border-gofa-hair/70 pt-3 text-xs text-gofa-ink">
                      {biz.servicesOffered.map((srv, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 bg-gofa-emerald" />
                          <span>{tField(srv, locale)}</span>
                        </li>
                      ))}
                    </ul>

                    {/* Metadata Grid */}
                    <dl className="grid grid-cols-2 gap-3 border-t border-gofa-hair/70 pt-3 text-xs">
                      <div>
                        <dt className="text-gofa-slate">{labels.priceBandLabel}</dt>
                        <dd className="mt-0.5 font-semibold text-gofa-ink">
                          {priceBandText(biz.priceBand)}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-gofa-slate">{labels.languagesLabel}</dt>
                        <dd className="mt-0.5 font-medium text-gofa-ink">
                          {biz.languagesSpoken
                            .map((code) => tField(LANGUAGE_LABELS[code], locale))
                            .join(', ')}
                        </dd>
                      </div>
                    </dl>

                    {/* Connected Destinations */}
                    {relatedDests.length > 0 && (
                      <div className="border-t border-gofa-hair/70 pt-3">
                        <p className="text-xs font-semibold text-gofa-slate">
                          {labels.relatedDestinationsHeading}
                        </p>
                        <div className="mt-1.5 flex flex-wrap gap-1.5">
                          {relatedDests.map((dest) => (
                            <Link
                              key={dest.slug}
                              href={`/${locale}/destinations/${dest.slug}`}
                              className="border border-gofa-hair bg-gofa-mist px-2 py-1 text-xs text-gofa-forest hover:border-gofa-emerald"
                            >
                              {tField(dest.title, locale)}
                            </Link>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Card Footer CTA */}
                <div className="flex items-center justify-between border-t border-gofa-hair bg-gofa-mist/50 px-6 py-4 text-xs">
                  <span className="font-mono text-gofa-slate">
                    {biz.coordinates.lat.toFixed(4)}°N, {biz.coordinates.lng.toFixed(4)}°E
                  </span>
                  <Link
                    href={`/${locale}/directory/${biz.slug}`}
                    className="bg-gofa-emerald px-3.5 py-2 font-semibold text-white transition-colors hover:bg-gofa-forest"
                  >
                    {labels.viewDetails} →
                  </Link>
                </div>
              </article>
            )
          })}
        </div>
      )}
    </div>
  )
}
