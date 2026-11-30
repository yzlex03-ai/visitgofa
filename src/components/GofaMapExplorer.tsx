'use client'

import React, { useEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import maplibregl from 'maplibre-gl'
import 'maplibre-gl/dist/maplibre-gl.css'
import {
  GOFA_CATEGORIES,
  GOFA_DESTINATIONS,
  tField,
  type CategorySlug,
  type GofaDestination,
} from '@/data/gofa-destinations'
import {
  BUSINESS_CATEGORIES,
  GOFA_BUSINESSES,
} from '@/data/gofa-businesses'
import {
  GOFA_TRAIL_CORRIDORS,
  buildTrailGeoJsonFeatureCollection,
  buildTrailGpxXml,
  type GofaTrailCorridor,
} from '@/data/gofa-trails'
import { GOFA_CURATED_ITINERARIES } from '@/data/gofa-itineraries'
import { haversineDistanceKm } from '@/lib/geo'
import type { AppLocale } from '@/i18n/routing'

export interface MapExplorerLabels {
  filterCategory: string
  allCategories: string
  minElevation: string
  showTrails: string
  showBusinesses: string
  selectedPlace: string
  elevation: string
  distanceFromSawla: string
  nearestNeighbors: string
  nearbyServicesHeading: string
  sampleServiceBadge: string
  verifiedServiceBadge: string
  browseDirectory: string
  matchingItinerariesHeading: string
  openTripPlanner: string
  daysUnit: string
  openGuide: string
  downloadGpx: string
  corridorsHeading: string
  corridorsSub: string
  flyTo: string
}

const CATEGORY_COLORS: Record<CategorySlug, string> = {
  nature: '#1B5E3F',
  culture: '#B45309',
  history: '#7C2D12',
  adventure: '#11422B',
  experiences: '#92400E',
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
  const mapContainerRef = useRef<HTMLDivElement | null>(null)
  const mapInstanceRef = useRef<maplibregl.Map | null>(null)
  const markersRef = useRef<maplibregl.Marker[]>([])
  const businessMarkersRef = useRef<maplibregl.Marker[]>([])

  const [activeCategory, setActiveCategory] = useState<CategorySlug | 'all'>('all')
  const [minElevation, setMinElevation] = useState<number>(0)
  const [showTrails, setShowTrails] = useState<boolean>(true)
  const [showBusinesses, setShowBusinesses] = useState<boolean>(true)
  const [selectedSlug, setSelectedSlug] = useState<string>(
    initialSlug || GOFA_DESTINATIONS[0].slug,
  )

  const filteredDestinations = useMemo(() => {
    return GOFA_DESTINATIONS.filter((d) => {
      if (activeCategory !== 'all' && d.category !== activeCategory) return false
      if (d.elevationMeters < minElevation) return false
      return true
    })
  }, [activeCategory, minElevation])

  const selectedDestination: GofaDestination = useMemo(() => {
    return (
      filteredDestinations.find((d) => d.slug === selectedSlug) ||
      filteredDestinations[0] ||
      GOFA_DESTINATIONS[0]
    )
  }, [filteredDestinations, selectedSlug])

  const nearbyAttractions = useMemo(() => {
    return GOFA_DESTINATIONS.filter((d) => d.slug !== selectedDestination.slug)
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

  // Initialize MapLibre GL JS with OpenFreeMap vector tiles
  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return

    const styleUrl =
      process.env.NEXT_PUBLIC_MAP_STYLE_URL ||
      'https://tiles.openfreemap.org/styles/liberty'

    const map = new maplibregl.Map({
      container: mapContainerRef.current,
      style: styleUrl,
      center: [36.8852, 6.2994], // Sawla capital center
      zoom: 9.2,
      pitch: 32,
      attributionControl: false,
    })

    map.addControl(
      new maplibregl.NavigationControl({ visualizePitch: true }),
      'top-right',
    )
    map.addControl(
      new maplibregl.AttributionControl({ compact: true }),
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
            visibility: 'visible',
          },
          paint: {
            'line-color': ['get', 'color'],
            'line-width': 3.5,
            'line-dasharray': [2, 1.5],
          },
        })
      }
    })

    mapInstanceRef.current = map

    return () => {
      map.remove()
      mapInstanceRef.current = null
    }
  }, [])

  // Toggle trail layer visibility
  useEffect(() => {
    const map = mapInstanceRef.current
    if (!map || !map.isStyleLoaded()) return
    if (map.getLayer('gofa-trails-line')) {
      map.setLayoutProperty(
        'gofa-trails-line',
        'visibility',
        showTrails ? 'visible' : 'none',
      )
    }
  }, [showTrails])

  // Sync destination markers
  useEffect(() => {
    const map = mapInstanceRef.current
    if (!map) return

    markersRef.current.forEach((m) => m.remove())
    markersRef.current = []

    filteredDestinations.forEach((dest) => {
      const el = document.createElement('button')
      el.type = 'button'
      el.className = 'gofa-map-pin'
      const isSelected = dest.slug === selectedDestination.slug
      const bg = CATEGORY_COLORS[dest.category] || '#1B5E3F'
      el.style.cssText = `
        width: ${isSelected ? '22px' : '16px'};
        height: ${isSelected ? '22px' : '16px'};
        border-radius: 9999px;
        background: ${bg};
        border: 2.5px solid #FFFFFF;
        box-shadow: 0 2px 6px rgba(15,23,42,0.35);
        cursor: pointer;
      `
      el.title = `${tField(dest.title, locale)} (${dest.elevationMeters}m)`
      el.setAttribute('aria-label', `${tField(dest.title, locale)} (${dest.elevationMeters}m)`)
      el.addEventListener('click', () => {
        setSelectedSlug(dest.slug)
        map.flyTo({
          center: [dest.coordinates.lng, dest.coordinates.lat],
          zoom: 11.2,
          essential: true,
        })
      })

      const marker = new maplibregl.Marker({ element: el })
        .setLngLat([dest.coordinates.lng, dest.coordinates.lat])
        .addTo(map)

      markersRef.current.push(marker)
    })
  }, [filteredDestinations, selectedDestination, locale])

  // Sync local business directory markers (square pins distinguished from circular destination pins)
  useEffect(() => {
    const map = mapInstanceRef.current
    if (!map) return

    businessMarkersRef.current.forEach((m) => m.remove())
    businessMarkersRef.current = []

    if (!showBusinesses) return

    GOFA_BUSINESSES.forEach((biz) => {
      const el = document.createElement('a')
      el.href = `/${locale}/directory/${biz.slug}`
      el.className = 'gofa-business-pin'
      const isVerified =
        biz.recordType === 'verified_partner' &&
        biz.verificationStatus === 'bureau_verified'
      el.style.cssText = `
        display: block;
        width: 13px;
        height: 13px;
        border-radius: 2px;
        background: ${isVerified ? '#065F46' : '#B45309'};
        border: 2px solid #FEF3C7;
        box-shadow: 0 1px 4px rgba(15,23,42,0.4);
        cursor: pointer;
      `
      const statusText = isVerified
        ? labels.verifiedServiceBadge
        : labels.sampleServiceBadge
      el.title = `${tField(biz.name, locale)} — ${statusText}`
      el.setAttribute('aria-label', `${tField(biz.name, locale)} (${statusText})`)

      const marker = new maplibregl.Marker({ element: el })
        .setLngLat([biz.coordinates.lng, biz.coordinates.lat])
        .addTo(map)

      businessMarkersRef.current.push(marker)
    })
  }, [showBusinesses, locale, labels.verifiedServiceBadge, labels.sampleServiceBadge])

  const handleFlyToDestination = (dest: GofaDestination) => {
    setSelectedSlug(dest.slug)
    mapInstanceRef.current?.flyTo({
      center: [dest.coordinates.lng, dest.coordinates.lat],
      zoom: 11.2,
      essential: true,
    })
  }

  const handleDownloadGpx = (trail: GofaTrailCorridor) => {
    const xml = buildTrailGpxXml(trail)
    const blob = new Blob([xml], { type: 'application/gpx+xml;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${trail.slug}.gpx`
    a.click()
    URL.revokeObjectURL(url)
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
            {labels.allCategories} ({GOFA_DESTINATIONS.length})
          </button>
          {GOFA_CATEGORIES.map((cat) => (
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

        <div className="flex flex-wrap items-center gap-5 text-xs">
          <label className="flex items-center gap-2 font-medium text-gofa-ink">
            <span>{labels.minElevation}:</span>
            <select
              value={minElevation}
              onChange={(e) => setMinElevation(Number(e.target.value))}
              className="border border-gofa-hair bg-gofa-paper px-2.5 py-1 font-mono text-xs"
            >
              <option value={0}>All (900m+)</option>
              <option value={1500}>1,500m+ (Mid-Highland)</option>
              <option value={2000}>2,000m+ (Cloud Escarpment)</option>
              <option value={2350}>2,350m+ (Alpine Peak)</option>
            </select>
          </label>

          <label className="flex cursor-pointer items-center gap-2 font-medium text-gofa-ink">
            <input
              type="checkbox"
              checked={showTrails}
              onChange={(e) => setShowTrails(e.target.checked)}
              className="h-4 w-4 accent-gofa-emerald"
            />
            <span>{labels.showTrails}</span>
          </label>

          <label className="flex cursor-pointer items-center gap-2 font-medium text-gofa-ink">
            <input
              type="checkbox"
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
        <div className="relative min-h-[520px] border border-gofa-hair bg-gofa-mist lg:col-span-8">
          <div
            ref={mapContainerRef}
            className="h-[520px] w-full"
            aria-label="Gofa Zone Interactive MapLibre Explorer"
          />

          {/* Quick POI Jumper Bar at bottom of map */}
          <div className="flex flex-wrap items-center gap-2 border-t border-gofa-hair bg-gofa-paper px-4 py-3">
            <span className="text-xs font-semibold text-gofa-slate">
              {labels.flyTo}:
            </span>
            {filteredDestinations.map((dest) => (
              <button
                key={dest.slug}
                type="button"
                onClick={() => handleFlyToDestination(dest)}
                className={
                  dest.slug === selectedDestination.slug
                    ? 'bg-gofa-emerald px-2.5 py-1 text-xs font-semibold text-white'
                    : 'border border-gofa-hair bg-gofa-mist/60 px-2.5 py-1 text-xs text-gofa-ink hover:border-gofa-emerald'
                }
              >
                {tField(dest.title, locale).split('&')[0]} ({dest.elevationMeters}m)
              </button>
            ))}
          </div>
        </div>

        {/* Selected Destination, PostGIS Nearby Attractions, Directory Services & Matching Itineraries Sidebar */}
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

            <div className="mt-6 grid grid-cols-2 gap-4 border-y border-gofa-hair py-4 text-xs">
              <div>
                <span className="text-gofa-slate">{labels.elevation}</span>
                <p className="mt-1 font-mono text-sm font-semibold text-gofa-ink">
                  {selectedDestination.elevationMeters} m
                </p>
              </div>
              <div>
                <span className="text-gofa-slate">{labels.distanceFromSawla}</span>
                <p className="mt-1 font-mono text-sm font-semibold text-gofa-ink">
                  {selectedDestination.distanceFromSawlaKm} km
                </p>
              </div>
              <div className="col-span-2">
                <span className="text-gofa-slate">GPS (WGS84 / SRID 4326)</span>
                <p className="mt-1 font-mono text-xs text-gofa-ink">
                  {selectedDestination.coordinates.lat.toFixed(4)}°N,{' '}
                  {selectedDestination.coordinates.lng.toFixed(4)}°E
                </p>
              </div>
            </div>

            {/* PostGIS / Haversine Nearest Attractions */}
            <div className="mt-6">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-gofa-forest">
                {labels.nearestNeighbors}
              </h3>
              <ul className="mt-3 space-y-2.5 text-xs">
                {nearbyAttractions.map(({ destination, distanceKm }) => (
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
                    <span className="font-mono text-gofa-slate">
                      {distanceKm} km
                    </span>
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
                {nearbyBusinesses.map(({ business, distanceKm }) => {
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
                        <span className="shrink-0 font-mono text-gofa-slate">
                          {distanceKm} km
                        </span>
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
                    href={`/${locale}/plan`}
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

      {/* Scenic Trekking & 4x4 Corridors with GPX Export & Itinerary Links */}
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
                className="flex flex-col justify-between border border-gofa-hair bg-gofa-paper p-6"
              >
                <div>
                  <div className="flex items-center justify-between text-xs">
                    <span
                      className="px-2.5 py-1 font-mono font-semibold text-white"
                      style={{ backgroundColor: trail.color }}
                    >
                      {trail.distanceKm} km · +{trail.ascentMeters}m
                    </span>
                    <span className="font-mono text-gofa-slate">
                      {trail.minElevationMeters}m → {trail.maxElevationMeters}m
                    </span>
                  </div>
                  <h3 className="mt-4 font-display text-xl font-normal text-gofa-ink">
                    {tField(trail.name, locale)}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-gofa-slate">
                    {tField(trail.summary, locale)}
                  </p>
                  <p className="mt-3 text-xs font-medium text-gofa-terracotta">
                    {tField(trail.durationLabel, locale)}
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

                <div className="mt-6 flex items-center justify-between border-t border-gofa-hair pt-4 text-xs">
                  <span className="font-mono text-gofa-slate">
                    {trail.waypoints.length} GPS Waypoints
                  </span>
                  <button
                    type="button"
                    onClick={() => handleDownloadGpx(trail)}
                    className="font-semibold text-gofa-forest underline-offset-4 hover:underline"
                  >
                    ↓ {labels.downloadGpx} (.gpx)
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
