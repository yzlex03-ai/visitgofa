'use client'

import { useEffect, useState } from 'react'

// Keeps the trip sheet available without a signal, for visitors on weak
// mobile data in Gofa. The worker covers only this page (see
// public/trip-sheet-sw.js); nothing is sent anywhere.
export function TripSheetOffline({ locale, note }: { locale: string; note: string }) {
  const [ready, setReady] = useState(false)

  useEffect(() => {
    if (!('serviceWorker' in navigator) || !('caches' in window)) return
    let cancelled = false
    const scope = `/${locale}/plan/saved`
    navigator.serviceWorker
      .register('/trip-sheet-sw.js', { scope })
      .then(async (registration) => {
        const worker = registration.active ?? registration.waiting ?? registration.installing
        if (!worker) return
        if (worker.state !== 'activated') {
          await new Promise<void>((resolve) => {
            worker.addEventListener('statechange', () => worker.state === 'activated' && resolve())
          })
        }
        const urls = [
          location.pathname,
          ...performance
            .getEntriesByType('resource')
            .map((entry) => entry.name)
            .filter((name) => name.startsWith(location.origin + '/_next/static/')),
        ]
        worker.postMessage({ type: 'cache-trip-sheet', urls })
        if (!cancelled) setReady(true)
      })
      .catch(() => {
        // Without the worker the sheet still works online.
      })
    return () => {
      cancelled = true
    }
  }, [locale])

  if (!ready) return null
  return (
    <p data-trip-sheet-offline className="no-print mt-2 text-sm text-gofa-slate">
      {note}
    </p>
  )
}
