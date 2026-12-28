'use client'

import { tField, type MappedDestination } from '@/data/gofa-destinations'
import { haversineDistanceKm } from '@/lib/geo'
import type { AppLocale } from '@/i18n/routing'

// A light drawing of where the mapped places are, shown before the full map.
// It uses only the approximate positions the full map already shows, plus a
// north arrow and a scale worked out from those positions. No roads, borders
// or terrain are drawn, because the site has no source for them. Nothing here
// downloads map tiles or the map library.

const WIDTH = 600
const PAD = 70

export function ZoneMapPreview({
  places,
  shown,
  selectedSlug,
  locale,
  colors,
  onSelect,
}: {
  // Every mapped place, so the drawing keeps its shape when a filter is on.
  places: MappedDestination[]
  // The places the current filter shows.
  shown: Set<string>
  selectedSlug: string
  locale: AppLocale
  colors: Record<string, string>
  onSelect: (place: MappedDestination) => void
}) {
  const lats = places.map((p) => p.coordinates.lat)
  const lngs = places.map((p) => p.coordinates.lng)
  const [minLat, maxLat, minLng, maxLng] = [Math.min(...lats), Math.max(...lats), Math.min(...lngs), Math.max(...lngs)]
  // Longitude degrees are shorter than latitude degrees this close to the equator,
  // only slightly, but scale them so distances on the drawing stay true.
  const kx = Math.cos((((minLat + maxLat) / 2) * Math.PI) / 180)
  const spanX = Math.max((maxLng - minLng) * kx, 0.01)
  const spanY = Math.max(maxLat - minLat, 0.01)
  const scale = (WIDTH - 2 * PAD) / spanX
  const height = Math.round(spanY * scale + 2 * PAD)
  const at = (p: MappedDestination) => ({
    x: PAD + (p.coordinates.lng - minLng) * kx * scale,
    y: PAD + (maxLat - p.coordinates.lat) * scale,
  })

  // Scale bar: 10 km, measured with the same distance formula the site uses.
  const kmPerUnit =
    haversineDistanceKm(minLat, minLng, minLat, maxLng) / ((maxLng - minLng) * kx * scale || 1)
  const barKm = 10
  const barLength = barKm / (kmPerUnit || 1)

  const points = places.map((p) => ({ place: p, ...at(p) }))
  // Put each name on the side with more room, so close places don't overlap.
  const side = (x: number, y: number) =>
    points.some((o) => o.x > x && o.x - x < 150 && Math.abs(o.y - y) < 40) || x > WIDTH - 170 ? 'left' : 'right'

  return (
    <div data-map-preview className="relative w-full overflow-hidden bg-gofa-mist">
      <svg
        viewBox={`0 0 ${WIDTH} ${height}`}
        className="block h-auto w-full"
        aria-hidden="true"
        focusable="false"
      >
        <rect x="0" y="0" width={WIDTH} height={height} fill="none" />
        {/* North arrow */}
        <g transform={`translate(${WIDTH - 30} ${height - 40})`} className="text-gofa-slate">
          <path d="M0 -18 L7 6 L0 1 L-7 6 Z" fill="currentColor" />
          <text y="22" textAnchor="middle" fontSize="16" fill="currentColor">N</text>
        </g>
        {/* Scale bar */}
        <g transform={`translate(24 ${height - 24})`} className="text-gofa-slate">
          <path d={`M0 0 H${barLength} M0 -5 V5 M${barLength} -5 V5`} stroke="currentColor" strokeWidth="2" fill="none" />
          <text x={barLength + 8} y="4" fontSize="16" fill="currentColor">{barKm} km</text>
        </g>
      </svg>
      {points.map(({ place, x, y }) => {
        const selected = place.slug === selectedSlug
        const visible = shown.has(place.slug)
        const title = tField(place.title, locale)
        const left = side(x, y) === 'left'
        // Phones show only the chosen place's name; wider screens show them all.
        return (
          <button
            key={place.slug}
            type="button"
            hidden={!visible}
            aria-pressed={selected}
            aria-label={title}
            data-preview-pin={place.slug}
            onClick={() => onSelect(place)}
            style={
              left
                ? { right: `${100 - (x / WIDTH) * 100}%`, top: `${(y / height) * 100}%`, transform: 'translate(22px, -50%)' }
                : { left: `${(x / WIDTH) * 100}%`, top: `${(y / height) * 100}%`, transform: 'translate(-22px, -50%)' }
            }
            className={`absolute flex min-h-11 min-w-11 items-center gap-1 ${left ? 'flex-row-reverse' : ''}`}
          >
            <span className="flex h-11 w-11 shrink-0 items-center justify-center">
              <span
                className={`block rounded-full border-2 border-white ${selected ? 'h-6 w-6 ring-2 ring-gofa-ink' : 'h-4 w-4'}`}
                style={{ backgroundColor: colors[place.category] }}
              />
            </span>
            <span
              aria-hidden="true"
              className={`max-w-[11rem] bg-gofa-paper/90 px-1.5 py-0.5 text-xs leading-tight text-gofa-ink ${
                left ? 'text-right' : 'text-left'
              } ${selected ? 'font-semibold' : 'hidden sm:block'}`}
            >
              {title}
            </span>
          </button>
        )
      })}
    </div>
  )
}
