import { NextRequest, NextResponse } from 'next/server'
import {
  buildPostGisNearbyBusinessesSql,
  buildPostGisNearbySql,
  findNearbyBusinesses,
  findNearbyDestinations,
} from '@/lib/geo'
import type { CategorySlug } from '@/data/gofa-destinations'
import type { BusinessType } from '@/data/gofa-businesses'

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)

  // Default origin: Sawla administrative capital (6.2994°N, 36.8852°E)
  const lat = Number(searchParams.get('lat') ?? '6.2994')
  const lng = Number(searchParams.get('lng') ?? '36.8852')
  const radiusKm = Number(searchParams.get('radiusKm') ?? '85')
  const category = (searchParams.get('category') ?? 'all') as CategorySlug | 'all'
  const includeBusinesses = searchParams.get('includeBusinesses') !== 'false'
  const businessType = (searchParams.get('businessType') ?? 'all') as
    | BusinessType
    | 'all'
  const verifiedBusinessesOnly =
    searchParams.get('verifiedBusinessesOnly') === 'true'
  const limit = Number(searchParams.get('limit') ?? '12')

  if (Number.isNaN(lat) || Number.isNaN(lng)) {
    return NextResponse.json(
      { error: 'Invalid lat or lng coordinates provided.' },
      { status: 400 },
    )
  }

  const results = findNearbyDestinations({
    lat,
    lng,
    radiusKm,
    category,
    limit,
  })

  const businessResults = includeBusinesses
    ? findNearbyBusinesses({
        lat,
        lng,
        radiusKm,
        businessType,
        verifiedOnly: verifiedBusinessesOnly,
        limit,
      })
    : []

  return NextResponse.json({
    distanceBasis: 'straight_line_between_approximate_pins',
    origin: { lat, lng },
    filters: {
      radiusKm,
      category,
      includeBusinesses,
      businessType,
      verifiedBusinessesOnly,
    },
    count: results.length,
    nearbyBusinessesCount: businessResults.length,
    postgisQueryTemplate: buildPostGisNearbySql(),
    postgisBusinessesQueryTemplate: buildPostGisNearbyBusinessesSql(),
    results: results.map(({ destination, distanceKm }) => ({
      slug: destination.slug,
      category: destination.category,
      title: destination.title,
      woreda: destination.woreda,
      coordinates: destination.coordinates,
      distanceFromOriginKm: distanceKm,
    })),
    nearbyBusinesses: businessResults.map(({ business, distanceKm }) => ({
      slug: business.slug,
      businessType: business.businessType,
      recordType: business.recordType,
      verificationStatus: business.verificationStatus,
      name: business.name,
      town: business.town,
      woreda: business.woreda,
      tagline: business.tagline,
      priceBand: business.priceBand,
      coordinates: business.coordinates,
      distanceFromOriginKm: distanceKm,
    })),
  })
}
