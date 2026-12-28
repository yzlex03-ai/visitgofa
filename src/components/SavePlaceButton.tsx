'use client'

import { useEffect, useState } from 'react'
import { SAVED_PLACES_EVENT, readSavedPlaces, writeSavedPlaces } from '@/lib/saved-places'

export function SavePlaceButton({
  slug,
  labels,
}: {
  slug: string
  labels: { save: string; saved: string }
}) {
  const [saved, setSaved] = useState(false)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const sync = () => setSaved(readSavedPlaces().includes(slug))
    sync()
    setReady(true)
    window.addEventListener(SAVED_PLACES_EVENT, sync)
    window.addEventListener('storage', sync)
    return () => {
      window.removeEventListener(SAVED_PLACES_EVENT, sync)
      window.removeEventListener('storage', sync)
    }
  }, [slug])

  const toggle = () => {
    const current = readSavedPlaces()
    writeSavedPlaces(saved ? current.filter((s) => s !== slug) : [...current, slug])
  }

  return (
    <button
      type="button"
      onClick={toggle}
      disabled={!ready}
      aria-pressed={saved}
      data-save-place={slug}
      className="no-print inline-flex min-h-11 items-center border border-white px-4 text-sm font-semibold text-white transition-colors hover:bg-white hover:text-gofa-forest disabled:opacity-60"
    >
      {saved ? `✓ ${labels.saved}` : labels.save}
    </button>
  )
}
