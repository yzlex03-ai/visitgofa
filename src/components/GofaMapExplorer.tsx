'use client'

import React, { useEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import type MapLibre from 'maplibre-gl'
import 'maplibre-gl/dist/maplibre-gl.css'
import {
  GOFA_CATEGORIES,
  MAPPED_DESTINATIONS,
  tField,
  type CategorySlug,
  type MappedDestination,
} from '@/data/gofa-destinations'
import {
  BUSINESS_CATEGORIES,
  GOFA_BUSINESSES,
} from '@/data/gofa-businesses'
import {
  GOFA_TRAIL_CORRIDORS,
  TRAIL_CAUTION,
  buildTrailGeoJsonFeatureCollection,
} from '@/data/gofa-trails'
import { GOFA_CURATED_ITINERARIES } from '@/data/gofa-itineraries'
import { haversineDistanceKm } from '@/lib/geo'
import { CLOTH } from '@/lib/cloth-colours'
import { ZoneMapPreview } from '@/components/ZoneMapPreview'
import type { AppLocale } from '@/i18n/routing'

export interface MapExplorerLabels {
  heading: string
  unavailable: string
  filterCategory: string
  allCategories: string
  showTrails: string
  showBusinesses: string
  selectedPlace: string
  nearestNeighbors: string
  nearbyServicesHeading: string
  sampleServiceBadge: string
  verifiedServiceBadge: string
  browseDirectory: string
  matchingItinerariesHeading: string
  openTripPlanner: string
  daysUnit: string
  openGuide: string
  corridorsHeading: string
  corridorsSub: string
  flyTo: string
  previewNote: string
  openFullMap: string
}

// Once a visitor opens the full map, later visits in the same tab open it
// straight away.
const FULL_MAP_KEY = 'visitgofa:full-map'

// Pin colours come from each category's cloth-palette colour.
const CATEGORY_COLORS = Object.fromEntries(
  GOFA_CATEGORIES.map((c) => [c.slug, c.accentColor]),
) as Record<CategorySlug, string>

function addPin(
  renderer: typeof MapLibre,
  map: MapLibre.Map,
  element: HTMLElement,
  coordinates: { lng: number; lat: number },
) {
  const marker = new renderer.Marker({ element })
    .setLngLat(coordinates)
    .addTo(map)

  // MapLibre clips markers outside the viewport but leaves them in the Tab order.
  // Reveal keyboard focus without selecting a destination or opening a service.
  element.addEventListener('focus', () => {
    if (!element.matches(':focus-visible')) return
    const center = marker.getLngLat()
    const { x, y } = map.project(center)
    const container = map.getContainer()
    // Tab can scroll the clipped container before MapLibre resets it on the next frame.
    container.scrollTo({ left: 0, top: 0, behavior: 'instant' })
    const { clientWidth, clientHeight } = container
    const margin = 16 // selected pin radius plus focus outline and offset
    if (
      map.isMoving() || x < margin || y < margin ||
      x > clientWidth - margin || y > clientHeight - margin
    ) {
      map.jumpTo({ center })
    }
    // The page itself may have scrolled to the pin's previous position.
    const rect = element.getBoundingClientRect()
    if (document.elementFromPoint(rect.x + rect.width / 2, rect.y + rect.height / 2) !== element) {
      element.scrollIntoView({ block: 'center', behavior: 'instant' })
    }
  })
  return marker
}

export function GofaMapExplorer({
  locale,
  labels,
  initialSlug,
}: {
  locale: AppLocale
  labels: MapExplorerLabels
  initialSlug?: string
}) {
  const viewportRef = useRef<HTMLDivElement | null>(null)
  const mapContainerRef = useRef<HTMLDivElement | null>(null)
  const mapInstanceRef = useRef<MapLibre.Map | null>(null)
  const markersRef = useRef(new Map<string, MapLibre.Marker>())
  const businessMarkersRef = useRef<MapLibre.Marker[]>([])

  const [activeCategory, setActiveCategory] = useState<CategorySlug | 'all'>('all')
  // The drawn map comes first; the full map, its library and its tiles load
  // only when the visitor asks for them.
  const [fullMap, setFullMap] = useState(false)
  const [renderer, setRenderer] = useState<typeof MapLibre | null>(null)
  const [mapUnavailable, setMapUnavailable] = useState(false)
  const [showTrails, setShowTrails] = useState(false)
  const [trailsReady, setTrailsReady] = useState(false)
  const [showBusinesses, setShowBusinesses] = useState<boolean>(true)
  const [selectedSlug, setSelectedSlug] = useState<string>(
    initialSlug || MAPPED_DESTINATIONS[0].slug,
  )

  const filteredDestinations = useMemo(() => {
    return MAPPED_DESTINATIONS.filter(
      d => activeCategory === 'all' || d.category === activeCategory,
    )
  }, [activeCategory])

  const selectedDestination: MappedDestination = useMemo(() => {
    return (
      filteredDestinations.find((d) => d.slug === selectedSlug) ||
      filteredDestinations[0] ||
      MAPPED_DESTINATIONS[0]
    )
  }, [filteredDestinations, selectedSlug])

  const nearbyAttractions = useMemo(() => {
    return MAPPED_DESTINATIONS.filter((d) => d.slug !== selectedDestination.slug)
      .map((d) => ({
        destination: d,
        distanceKm: haversineDistanceKm(
          selectedDestination.coordinates.lat,
          selectedDestination.coordinates.lng,
          d.coordinates.lat,
          d.coordinates.lng,
        ),
      }))
      .sort((a, b) => a.distanceKm - b.distanceKm)
      .slice(0, 3)
  }, [selectedDestination])

  const nearbyBusinesses = useMemo(() => {
    return GOFA_BUSINESSES.map((b) => ({
      business: b,
      distanceKm: haversineDistanceKm(
        selectedDestination.coordinates.lat,
        selectedDestination.coordinates.lng,
        b.coordinates.lat,
        b.coordinates.lng,
      ),
    }))
      .sort((a, b) => a.distanceKm - b.distanceKm)
      .slice(0, 3)
  }, [selectedDestination])

  const matchingItineraries = useMemo(() => {
    return GOFA_CURATED_ITINERARIES.filter((itin) =>
      itin.destinationSlugs.includes(selectedDestination.slug),
    )
  }, [selectedDestination])

  useEffect(() => {
    try {
      if (sessionStorage.getItem(FULL_MAP_KEY) === '1') setFullMap(true)
    } catch {
      // Storage can be blocked; the drawn map then stays first.
    }
  }, [])

  const openFullMap = () => {
    try {
      sessionStorage.setItem(FULL_MAP_KEY, '1')
    } catch {
      // Not remembered; it still opens now.
    }
    setFullMap(true)
  }

  // Keep the text picker usable without downloading WebGL code below the fold.
  useEffect(() => {
    const viewport = viewportRef.current
    if (!fullMap || !viewport) return
    let active = true
    const load = async () => {
      try {
        const library = await import('maplibre-gl')
        if (active) setRenderer(library.default)
      } catch {
        if (active) setMapUnavailable(true)
      }
    }
    let observer: IntersectionObserver | undefined
    if ('IntersectionObserver' in window) {
      observer = new IntersectionObserver(entries => {
        if (!entries.some(entry => entry.isIntersecting)) return
        observer?.disconnect()
        void load()
      })
      observer.observe(viewport)
    } else {
      void load()
    }
    return () => {
      active = false
      observer?.disconnect()
    }
  }, [fullMap])

  // Initialize MapLibre GL JS with OpenFreeMap vector tiles
  useEffect(() => {
    if (!renderer || mapUnavailable || !mapContainerRef.current || mapInstanceRef.current) return

    const styleUrl =
      process.env.NEXT_PUBLIC_MAP_STYLE_URL ||
      'https://tiles.openfreemap.org/styles/liberty'

    // A visitor may have changed the selection while the module was loading.
    const initialArea = selectedDestination
    let map: MapLibre.Map
    try {
      map = new renderer.Map({
        container: mapContainerRef.current,
        style: styleUrl,
        center: [initialArea.coordinates.lng, initialArea.coordinates.lat],
        zoom: 9.2,
        pitch: 32,
        attributionControl: false,
      })
    } catch {
      // MapLibre throws synchronously when the browser cannot create WebGL.
      setMapUnavailable(true)
      return
    }

    // The initial style can fail asynchronously. Once it exists, a missing
    // tile, sprite or glyph must not take down the rest of the map.
    const onStyleError = () => {
      if (!map.getStyle()) setMapUnavailable(true)
    }
    map.on('error', onStyleError)
    map.once('styledata', () => map.off('error', onStyleError))

    map.addControl(
      new renderer.NavigationControl({ visualizePitch: true }),
      'top-right',
    )
    map.addControl(
      new renderer.AttributionControl({ compact: true }),
      'bottom-right',
    )

    map.on('load', () => {
      const geojson = buildTrailGeoJsonFeatureCollection()
      if (!map.getSource('gofa-trails')) {
        map.addSource('gofa-trails', {
          type: 'geojson',
          data: geojson,
        })

        map.addLayer({
          id: 'gofa-trails-line',
          type: 'line',
          source: 'gofa-trails',
          layout: {
            'line-join': 'round',
            'line-cap': 'round',
            visibility: 'none',
          },
          paint: {
            'line-color': ['get', 'color'],
            'line-width': 3.5,
            'line-dasharray': [2, 1.5],
          },
        })
      }
      setTrailsReady(true)
    })

    mapInstanceRef.current = map

    return () => {
      map.off('error', onStyleError)
      map.remove()
      mapInstanceRef.current = null
    }
  }, [renderer, mapUnavailable])

  // Toggle trail layer visibility
  useEffect(() => {
    const map = mapInstanceRef.current
    if (!map || !trailsReady) return
    if (map.getLayer('gofa-trails-line')) {
      map.setLayoutProperty(
        'gofa-trails-line',
        'visibility',
        showTrails ? 'visible' : 'none',
      )
    }
  }, [showTrails, trailsReady])

  // Sync destination markers
  useEffect(() => {
    const map = mapInstanceRef.current
    if (!map || !renderer) return

    markersRef.current.forEach((m) => m.remove())
    markersRef.current.clear()

    filteredDestinations.forEach((dest) => {
      const el = document.createElement('button')
      el.type = 'button'
      el.className = 'gofa-map-pin h-[16px] w-[16px] aria-pressed:h-[22px] aria-pressed:w-[22px] focus-visible:z-10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gofa-ink'
      const bg = CATEGORY_COLORS[dest.category] || CLOTH.greenDeep
      el.style.cssText = `
        border-radius: 9999px;
        background: ${bg};
        border: 2.5px solid ${CLOTH.white};
        box-shadow: 0 2px 6px rgba(28,27,25,0.35);
        cursor: pointer;
      `
      el.title = tField(dest.title, locale)
      el.setAttribute('aria-label', el.title)
      el.addEventListener('click', () => {
        setSelectedSlug(dest.slug)
        map.flyTo({
          center: [dest.coordinates.lng, dest.coordinates.lat],
          zoom: 11.2,
        })
      })

      markersRef.current.set(dest.slug, addPin(renderer, map, el, dest.coordinates))
    })
  }, [renderer, filteredDestinations, locale])

  // Keep each button mounted so keyboard focus survives a selection change.
  useEffect(() => {
    markersRef.current.forEach((marker, slug) => {
      marker.getElement().setAttribute('aria-pressed', String(slug === selectedDestination.slug))
    })
  }, [renderer, filteredDestinations, locale, selectedDestination.slug])

  // Sync local business directory markers (square pins distinguished from circular destination pins)
  useEffect(() => {
    const map = mapInstanceRef.current
    if (!map || !renderer) return

    businessMarkersRef.current.forEach((m) => m.remove())
    businessMarkersRef.current = []

    if (!showBusinesses) return

    GOFA_BUSINESSES.forEach((biz) => {
      const el = document.createElement('a')
      el.href = `/${locale}/directory/${biz.slug}`
      // MapLibre otherwise assigns role="button" to custom markers, including links.
      el.setAttribute('role', 'link')
      el.className = 'gofa-business-pin focus-visible:z-10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gofa-ink'
      const isVerified =
        biz.recordType === 'verified_partner' &&
        biz.verificationStatus === 'bureau_verified'
      el.style.cssText = `
        display: block;
        width: 13px;
        height: 13px;
        border-radius: 2px;
        background: ${isVerified ? CLOTH.greenDeep : CLOTH.redDeep};
        border: 2px solid ${CLOTH.white};
        box-shadow: 0 1px 4px rgba(28,27,25,0.4);
        cursor: pointer;
      `
      const statusText = isVerified
        ? labels.verifiedServiceBadge
        : labels.sampleServiceBadge
      el.title = `${tField(biz.name, locale)} — ${statusText}`
      el.setAttribute('aria-label', `${tField(biz.name, locale)} (${statusText})`)

      businessMarkersRef.current.push(addPin(renderer, map, el, biz.coordinates))
    })
  }, [renderer, showBusinesses, locale, labels.verifiedServiceBadge, labels.sampleServiceBadge])

  const handleFlyToDestination = (dest: MappedDestination) => {
    setSelectedSlug(dest.slug)
    mapInstanceRef.current?.flyTo({
      center: [dest.coordinates.lng, dest.coordinates.lat],
      zoom: 11.2,
    })
  }

  return (
    <div className="space-y-12">
      {/* Filter Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 border border-gofa-hair bg-gofa-mist p-5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="mr-2 text-xs font-semibold uppercase tracking-wider text-gofa-slate">
            {labels.filterCategory}:
          </span>
          <button
            type="button"
            aria-pressed={activeCategory === 'all'}
            onClick={() => setActiveCategory('all')}
            className={
              activeCategory === 'all'
                ? 'bg-gofa-forest px-3.5 py-1.5 text-xs font-semibold text-white'
                : 'border border-gofa-hair bg-gofa-paper px-3.5 py-1.5 text-xs font-medium text-gofa-ink hover:border-gofa-emerald'
            }
          >
            {labels.allCategories} ({MAPPED_DESTINATIONS.length})
          </button>
          {GOFA_CATEGORIES.filter(cat => MAPPED_DESTINATIONS.some(d => d.category === cat.slug)).map((cat) => (
            <button
              key={cat.slug}
              type="button"
              aria-pressed={activeCategory === cat.slug}
              onClick={() => setActiveCategory(cat.slug)}
              className={
                activeCategory === cat.slug
                  ? 'bg-gofa-forest px-3.5 py-1.5 text-xs font-semibold text-white'
                  : 'border border-gofa-hair bg-gofa-paper px-3.5 py-1.5 text-xs font-medium text-gofa-ink hover:border-gofa-emerald'
              }
            >
              {tField(cat.title, locale)}
            </button>
          ))}
        </div>

        <div hidden={!fullMap || mapUnavailable} className={!fullMap || mapUnavailable ? undefined : "flex flex-wrap items-center gap-5 text-xs"}>
          <label className="flex cursor-pointer items-center gap-2 font-medium text-gofa-ink">
            <input
              type="checkbox"
              disabled={!trailsReady}
              checked={showTrails}
              onChange={(e) => setShowTrails(e.target.checked)}
              className="h-4 w-4 accent-gofa-emerald"
            />
            <span>{labels.showTrails}</span>
          </label>

          <label className="flex cursor-pointer items-center gap-2 font-medium text-gofa-ink">
            <input
              type="checkbox"
              disabled={!trailsReady}
              checked={showBusinesses}
              onChange={(e) => setShowBusinesses(e.target.checked)}
              className="h-4 w-4 accent-gofa-emerald"
            />
            <span>
              {labels.showBusinesses} ({GOFA_BUSINESSES.length})
            </span>
          </label>
        </div>
      </div>

      {/* Main Map + Inspector Grid */}
      <div className="grid gap-8 lg:grid-cols-12">
        {/* MapLibre GL JS Viewport */}
        <div className="relative min-w-0 border border-gofa-hair bg-gofa-mist lg:col-span-8">
          <div
            ref={viewportRef}
            data-testid="map-viewport"
            aria-busy={fullMap && !mapUnavailable && !trailsReady}
            role="region"
            aria-label={labels.heading}
          >
            {!fullMap && (
              <>
                <ZoneMapPreview
                  places={MAPPED_DESTINATIONS}
                  shown={new Set(filteredDestinations.map((d) => d.slug))}
                  selectedSlug={selectedDestination.slug}
                  locale={locale}
                  colors={CATEGORY_COLORS}
                  onSelect={(d) => setSelectedSlug(d.slug)}
                />
                <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-gofa-hair bg-gofa-paper px-4 py-3">
                  <p className="mr-auto text-xs text-gofa-slate">{labels.previewNote}</p>
                  <button
                    type="button"
                    data-open-full-map
                    onClick={openFullMap}
                    className="min-h-11 bg-gofa-forest px-4 text-sm font-semibold text-white hover:bg-gofa-emerald"
                  >
                    {labels.openFullMap}
                  </button>
                </div>
              </>
            )}
            <div
              hidden={!fullMap || mapUnavailable}
              ref={mapContainerRef}
              className="h-[520px] w-full"
            />
          </div>

          <div role="status" aria-live="polite" aria-atomic="true">
            {mapUnavailable && (
              <p className="px-4 py-3 text-sm text-gofa-ink">{labels.unavailable}</p>
            )}
          </div>

          {/* The text controls stay mounted, including when the map fails. */}
          <div
            role="group"
            aria-label={labels.flyTo}
            className="flex flex-wrap items-center gap-2 border-t border-gofa-hair bg-gofa-paper px-4 py-3"
          >
            <span className="text-xs font-semibold text-gofa-slate">
              {labels.flyTo}:
            </span>
            {filteredDestinations.map((dest) => (
              <button
                key={dest.slug}
                type="button"
                aria-pressed={dest.slug === selectedDestination.slug}
                onClick={() => handleFlyToDestination(dest)}
                className={
                  dest.slug === selectedDestination.slug
                    ? 'min-h-11 bg-gofa-emerald px-2.5 py-1 text-xs font-semibold text-white'
                    : 'min-h-11 border border-gofa-hair bg-gofa-mist/60 px-2.5 py-1 text-xs text-gofa-ink hover:border-gofa-emerald'
                }
              >
                {tField(dest.title, locale)}
              </button>
            ))}
          </div>
        </div>

        {/* Selected Destination, Nearby Attractions, Directory Services & Matching Itineraries Sidebar */}
        <aside className="flex flex-col justify-between border border-gofa-hair bg-gofa-paper p-6 lg:col-span-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-gofa-terracotta">
              {labels.selectedPlace} · {tField(selectedDestination.woreda, locale)}
            </p>
            <h2 className="mt-2 font-display text-2xl font-normal text-gofa-ink">
              {tField(selectedDestination.title, locale)}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-gofa-slate">
              {tField(selectedDestination.summary, locale)}
            </p>

            {/* Nearby areas by straight-line separation */}
            <div className="mt-6">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-gofa-forest">
                {labels.nearestNeighbors}
              </h3>
              <ul className="mt-3 space-y-2.5 text-xs">
                {nearbyAttractions.map(({ destination }) => (
                  <li
                    key={destination.slug}
                    className="flex items-center justify-between border-b border-gofa-hair/60 pb-2"
                  >
                    <button
                      type="button"
                      onClick={() => handleFlyToDestination(destination)}
                      className="text-left font-medium text-gofa-ink hover:text-gofa-forest hover:underline"
                    >
                      {tField(destination.title, locale)}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            {/* PostGIS / Haversine Nearest Directory Services */}
            <div className="mt-6 border-t border-gofa-hair pt-5">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-gofa-forest">
                  {labels.nearbyServicesHeading}
                </h3>
                <Link
                  href={`/${locale}/directory`}
                  className="text-xs font-semibold text-gofa-terracotta hover:underline"
                >
                  {labels.browseDirectory} →
                </Link>
              </div>
              <ul className="mt-3 space-y-2.5 text-xs">
                {nearbyBusinesses.map(({ business }) => {
                  const catMeta = BUSINESS_CATEGORIES.find(
                    (c) => c.slug === business.businessType,
                  )
                  const isVerified =
                    business.recordType === 'verified_partner' &&
                    business.verificationStatus === 'bureau_verified'
                  return (
                    <li
                      key={business.slug}
                      className="border-b border-gofa-hair/60 pb-2 last:border-b-0"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <Link
                          href={`/${locale}/directory/${business.slug}`}
                          className="font-medium text-gofa-ink hover:text-gofa-forest hover:underline"
                        >
                          {tField(business.name, locale)}
                        </Link>
                      </div>
                      <div className="mt-1 flex flex-wrap items-center justify-between gap-2 text-[11px] text-gofa-slate">
                        <span>
                          {catMeta
                            ? tField(catMeta.label, locale)
                            : business.businessType}
                        </span>
                        <span
                          className={
                            isVerified
                              ? 'bg-emerald-900/15 px-1.5 py-0.5 font-medium text-emerald-900'
                              : 'bg-amber-900/15 px-1.5 py-0.5 font-medium text-amber-950'
                          }
                        >
                          {isVerified
                            ? labels.verifiedServiceBadge
                            : labels.sampleServiceBadge}
                        </span>
                      </div>
                    </li>
                  )
                })}
              </ul>
            </div>

            {/* Matching Curated Multi-Day Itineraries */}
            {matchingItineraries.length > 0 && (
              <div className="mt-6 border-t border-gofa-hair pt-5">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-gofa-forest">
                    {labels.matchingItinerariesHeading}
                  </h3>
                  <Link
                    href={`/${locale}/plan/builder`}
                    className="text-xs font-semibold text-gofa-terracotta hover:underline"
                  >
                    {labels.openTripPlanner} →
                  </Link>
                </div>
                <ul className="mt-3 space-y-2 text-xs">
                  {matchingItineraries.map((itin) => (
                    <li
                      key={itin.slug}
                      className="flex items-center justify-between gap-2 border-b border-gofa-hair/60 pb-2 last:border-b-0"
                    >
                      <Link
                        href={`/${locale}/plan/${itin.slug}`}
                        className="font-medium text-gofa-ink hover:text-gofa-forest hover:underline"
                      >
                        {tField(itin.title, locale)}
                      </Link>
                      <span className="shrink-0 bg-gofa-mist px-2 py-0.5 font-mono text-[11px] font-semibold text-gofa-forest">
                        {itin.durationDays} {labels.daysUnit}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          <div className="mt-6 pt-4">
            <Link
              href={`/${locale}/destinations/${selectedDestination.slug}`}
              className="block w-full bg-gofa-emerald py-3 text-center text-xs font-semibold text-white transition-colors hover:bg-gofa-forest"
            >
              {labels.openGuide} →
            </Link>
          </div>
        </aside>
      </div>

      <div className="border-t border-gofa-hair pt-12">
        <h2 className="font-display text-3xl font-normal text-gofa-ink">
          {labels.corridorsHeading}
        </h2>
        <p className="mt-2 max-w-2xl text-sm text-gofa-slate">
          {labels.corridorsSub}
        </p>

        <div className="mt-8 grid gap-6 md:grid-cols-2">
          {GOFA_TRAIL_CORRIDORS.map((trail) => {
            const corridorItineraries = GOFA_CURATED_ITINERARIES.filter((itin) =>
              itin.linkedTrailCorridorSlugs.includes(trail.slug),
            )
            return (
              <div
                key={trail.id}
                id={trail.slug}
                data-map-guide=""
                tabIndex={-1}
                className="flex scroll-mt-36 flex-col justify-between border border-gofa-hair bg-gofa-paper p-6"
              >
                <div>
                  <h3 className="mt-4 font-display text-xl font-normal text-gofa-ink">
                    {tField(trail.name, locale)}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-gofa-slate">
                    {tField(trail.summary, locale)}
                  </p>
                  <p className="mt-3 text-sm font-medium text-gofa-ink">
                    {tField(TRAIL_CAUTION, locale)}
                  </p>
                  {corridorItineraries.length > 0 && (
                    <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-gofa-hair/60 pt-3 text-xs">
                      <span className="font-semibold text-gofa-slate">
                        {labels.matchingItinerariesHeading}:
                      </span>
                      {corridorItineraries.map((itin) => (
                        <Link
                          key={itin.slug}
                          href={`/${locale}/plan/${itin.slug}`}
                          className="border border-gofa-hair bg-gofa-mist px-2 py-0.5 font-medium text-gofa-forest hover:border-gofa-emerald"
                        >
                          {itin.durationDays} {labels.daysUnit} · {tField(itin.title, locale)}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
