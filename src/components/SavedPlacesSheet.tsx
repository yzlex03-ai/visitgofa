'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { SAVED_PLACES_EVENT, readSavedPlaces, writeSavedPlaces } from '@/lib/saved-places'

export interface SheetPlace {
  slug: string
  title: string
  tagline: string
  woreda: string
  summary: string
  facts: { label: string; value: string }[]
  mapped: boolean
}

export interface SheetLabels {
  empty: string
  browse: string
  count: string
  remove: string
  clear: string
  print: string
  readGuide: string
  onMap: string
  woreda: string
}

export function SavedPlacesSheet({
  locale,
  places,
  labels,
}: {
  locale: string
  places: SheetPlace[]
  labels: SheetLabels
}) {
  const [slugs, setSlugs] = useState<string[] | null>(null)

  useEffect(() => {
    const sync = () => setSlugs(readSavedPlaces())
    sync()
    window.addEventListener(SAVED_PLACES_EVENT, sync)
    window.addEventListener('storage', sync)
    return () => {
      window.removeEventListener(SAVED_PLACES_EVENT, sync)
      window.removeEventListener('storage', sync)
    }
  }, [])

  if (slugs === null) return null
  const bySlug = new Map(places.map((p) => [p.slug, p]))
  const saved = slugs.map((s) => bySlug.get(s)).filter((p): p is SheetPlace => Boolean(p))

  if (saved.length === 0) {
    return (
      <div data-saved-empty className="mt-8 border-l-4 border-gofa-stripe bg-gofa-mist/70 p-5">
        <p className="text-gofa-ink">{labels.empty}</p>
        <Link
          href={`/${locale}/destinations`}
          className="mt-1 inline-flex min-h-11 items-center font-semibold text-gofa-forest underline decoration-gofa-stripe underline-offset-4"
        >
          {labels.browse}
        </Link>
      </div>
    )
  }

  return (
    <div className="mt-8">
      <div className="no-print flex flex-wrap items-center gap-3">
        <p className="mr-auto text-sm text-gofa-slate">{labels.count.replace('{count}', String(saved.length))}</p>
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex min-h-11 items-center bg-gofa-forest px-4 text-sm font-semibold text-white hover:bg-gofa-emerald"
        >
          {labels.print}
        </button>
        <button
          type="button"
          onClick={() => writeSavedPlaces([])}
          className="inline-flex min-h-11 items-center border border-gofa-forest px-4 text-sm font-semibold text-gofa-forest hover:bg-gofa-mist"
        >
          {labels.clear}
        </button>
      </div>
      <ol className="mt-6 space-y-6">
        {saved.map((place, i) => (
          <li key={place.slug} data-saved-place={place.slug} className="print-break-inside-avoid border-t border-gofa-hair pt-5">
            <h2 className="font-display text-2xl text-gofa-ink">
              {i + 1}. {place.title}
            </h2>
            <p className="mt-1 text-sm font-semibold text-gofa-terracotta">{place.tagline}</p>
            <p className="mt-2 leading-relaxed text-gofa-slate">{place.summary}</p>
            <dl className="mt-3 grid gap-x-6 gap-y-1 text-sm sm:grid-cols-2">
              <div>
                <dt className="inline font-semibold text-gofa-ink">{labels.woreda}: </dt>
                <dd className="inline text-gofa-slate">{place.woreda}</dd>
              </div>
              {place.facts.map((fact) => (
                <div key={fact.label}>
                  <dt className="inline font-semibold text-gofa-ink">{fact.label}: </dt>
                  <dd className="inline text-gofa-slate">{fact.value}</dd>
                </div>
              ))}
            </dl>
            <div className="no-print mt-1 flex flex-wrap gap-x-5">
              <Link
                href={`/${locale}/destinations/${place.slug}`}
                className="inline-flex min-h-11 items-center text-sm font-semibold text-gofa-forest underline decoration-gofa-stripe underline-offset-4"
              >
                {labels.readGuide}
              </Link>
              {place.mapped && (
                <Link
                  href={`/${locale}/map?place=${place.slug}`}
                  className="inline-flex min-h-11 items-center text-sm font-semibold text-gofa-forest underline decoration-gofa-stripe underline-offset-4"
                >
                  {labels.onMap}
                </Link>
              )}
              <button
                type="button"
                onClick={() => writeSavedPlaces(slugs.filter((s) => s !== place.slug))}
                className="inline-flex min-h-11 items-center text-sm font-semibold text-gofa-terracotta underline underline-offset-4"
              >
                {labels.remove}
                <span className="sr-only">: {place.title}</span>
              </button>
            </div>
          </li>
        ))}
      </ol>
    </div>
  )
}
