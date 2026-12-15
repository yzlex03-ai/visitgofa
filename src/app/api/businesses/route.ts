import { demoStorageEnabled } from '@/lib/demo-storage'
import { NextRequest, NextResponse } from 'next/server'
import {
  GOFA_BUSINESSES,
  type BusinessType,
} from '@/data/gofa-businesses'
import {
  buildPostGisNearbyBusinessesSql,
  findNearbyBusinesses,
} from '@/lib/geo'

const VALID_TYPES = new Set<BusinessType | 'all'>([
  'all',
  'hotel',
  'guesthouse',
  'restaurant',
  'coffee_house',
  'tour_operator',
  'local_guide',
  'transport_4x4',
  'dunguze_shop',
])

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)

  const q = (searchParams.get('q') ?? '').trim().toLowerCase()
  const rawType = (searchParams.get('type') ?? 'all') as BusinessType | 'all'
  const woreda = (searchParams.get('woreda') ?? '').trim().toLowerCase()
  const verifiedOnly = searchParams.get('verifiedOnly') === 'true'
  const latParam = searchParams.get('lat')
  const lngParam = searchParams.get('lng')
  const radiusKm = Math.min(Math.max(Number(searchParams.get('radiusKm') ?? '100'), 1), 300)
  const limit = Math.min(Math.max(Number(searchParams.get('limit') ?? '50'), 1), 100)

  if (!VALID_TYPES.has(rawType)) {
    return NextResponse.json(
      { error: 'Invalid business type filter.' },
      { status: 400 },
    )
  }

  let items = GOFA_BUSINESSES.map((business) => ({
    business,
    distanceKm: null as number | null,
  }))

  if (latParam !== null && lngParam !== null) {
    const lat = Number(latParam)
    const lng = Number(lngParam)
    if (Number.isNaN(lat) || Number.isNaN(lng)) {
      return NextResponse.json(
        { error: 'Invalid lat or lng coordinates provided.' },
        { status: 400 },
      )
    }
    items = findNearbyBusinesses({
      lat,
      lng,
      radiusKm,
      businessType: rawType,
      verifiedOnly,
      limit,
    }).map((r) => ({ business: r.business, distanceKm: r.distanceKm }))
  } else {
    items = items.filter(({ business }) => {
      if (rawType !== 'all' && business.businessType !== rawType) return false
      if (verifiedOnly && business.verificationStatus !== 'bureau_verified') return false
      return true
    })
  }

  if (woreda) {
    items = items.filter(
      ({ business }) =>
        business.woreda.en.toLowerCase().includes(woreda) ||
        business.woreda.am.toLowerCase().includes(woreda) ||
        business.town.en.toLowerCase().includes(woreda) ||
        business.town.am.toLowerCase().includes(woreda),
    )
  }

  if (q) {
    items = items.filter(
      ({ business }) =>
        business.name.en.toLowerCase().includes(q) ||
        business.name.am.toLowerCase().includes(q) ||
        business.tagline.en.toLowerCase().includes(q) ||
        business.tagline.am.toLowerCase().includes(q) ||
        business.description.en.toLowerCase().includes(q) ||
        business.description.am.toLowerCase().includes(q),
    )
  }

  const sliced = items.slice(0, limit)

  return NextResponse.json({
    count: sliced.length,
    filters: {
      q: q || null,
      type: rawType,
      woreda: woreda || null,
      verifiedOnly,
      radiusKm: latParam && lngParam ? radiusKm : null,
    },
    postgisQueryTemplate: buildPostGisNearbyBusinessesSql(),
    distanceBasis: 'straight_line_between_approximate_pins',
    results: sliced.map(({ business, distanceKm }) => ({
      slug: business.slug,
      businessType: business.businessType,
      recordType: business.recordType,
      verificationStatus: business.verificationStatus,
      featured: business.featured,
      name: business.name,
      woreda: business.woreda,
      town: business.town,
      tagline: business.tagline,
      priceBand: business.priceBand,
      languagesSpoken: business.languagesSpoken,
      coordinates: business.coordinates,
      addressLabel: business.addressLabel,
      inquiryEnabled: demoStorageEnabled() && business.contact.inquiryEnabled,
      relatedDestinationSlugs: business.relatedDestinationSlugs,
      ...(distanceKm !== null ? { distanceKm } : {}),
    })),
  })
}
