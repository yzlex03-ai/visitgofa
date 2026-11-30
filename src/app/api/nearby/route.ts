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
  const minElevation = Number(searchParams.get('minElevation') ?? '0')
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
    minElevation,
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
    origin: { lat, lng },
    filters: {
      radiusKm,
      category,
      minElevation,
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
      elevationMeters: destination.elevationMeters,
      coordinates: destination.coordinates,
      distanceFromOriginKm: distanceKm,
      distanceFromSawlaKm: destination.distanceFromSawlaKm,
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
