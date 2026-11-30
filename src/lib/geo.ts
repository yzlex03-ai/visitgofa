import {
  GOFA_DESTINATIONS,
  type CategorySlug,
  type GofaDestination,
} from '@/data/gofa-destinations'
import {
  GOFA_BUSINESSES,
  type BusinessType,
  type GofaBusiness,
} from '@/data/gofa-businesses'

const EARTH_RADIUS_KM = 6371

export function haversineDistanceKm(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number,
): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180
  const dLat = toRad(lat2 - lat1)
  const dLng = toRad(lng2 - lng1)
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2)
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  return Math.round(EARTH_RADIUS_KM * c * 10) / 10
}

export interface NearbyQueryOptions {
  lat: number
  lng: number
  radiusKm?: number
  category?: CategorySlug | 'all'
  minElevation?: number
  limit?: number
}

export interface NearbyDestinationResult {
  destination: GofaDestination
  distanceKm: number
}

export interface NearbyBusinessQueryOptions {
  lat: number
  lng: number
  radiusKm?: number
  businessType?: BusinessType | 'all'
  verifiedOnly?: boolean
  limit?: number
}

export interface NearbyBusinessResult {
  business: GofaBusiness
  distanceKm: number
}

/**
 * Generates parameterized PostGIS SQL using ST_DWithin & ST_DistanceSphere
 * for production PostgreSQL + PostGIS queries on the `destinations` table.
 */
export function buildPostGisNearbySql() {
  return `
    SELECT
      id,
      slug,
      category,
      elevation_meters AS "elevationMeters",
      distance_from_sawla_km AS "distanceFromSawlaKm",
      latitude,
      longitude,
      ROUND(
        (ST_DistanceSphere(
          ST_SetSRID(ST_MakePoint(longitude, latitude), 4326),
          ST_SetSRID(ST_MakePoint($1, $2), 4326)
        ) / 1000.0)::numeric,
        1
      ) AS "distanceKm"
    FROM destinations
    WHERE _status = 'published'
      AND ST_DWithin(
        ST_SetSRID(ST_MakePoint(longitude, latitude), 4326)::geography,
        ST_SetSRID(ST_MakePoint($1, $2), 4326)::geography,
        $3 * 1000.0
      )
    ORDER BY "distanceKm" ASC
    LIMIT $4;
  `.trim()
}

/**
 * Generates parameterized PostGIS SQL using ST_DWithin & ST_DistanceSphere
 * for spatial lookup of local businesses on the `businesses` table.
 */
export function buildPostGisNearbyBusinessesSql() {
  return `
    SELECT
      id,
      slug,
      business_type AS "businessType",
      record_type AS "recordType",
      verification_status AS "verificationStatus",
      location_latitude AS "latitude",
      location_longitude AS "longitude",
      ROUND(
        (ST_DistanceSphere(
          ST_SetSRID(ST_MakePoint(location_longitude, location_latitude), 4326),
          ST_SetSRID(ST_MakePoint($1, $2), 4326)
        ) / 1000.0)::numeric,
        1
      ) AS "distanceKm"
    FROM businesses
    WHERE _status = 'published'
      AND ($5::text IS NULL OR business_type = $5::text)
      AND ST_DWithin(
        ST_SetSRID(ST_MakePoint(location_longitude, location_latitude), 4326)::geography,
        ST_SetSRID(ST_MakePoint($1, $2), 4326)::geography,
        $3 * 1000.0
      )
    ORDER BY "distanceKm" ASC
    LIMIT $4;
  `.trim()
}

export function findNearbyDestinations({
  lat,
  lng,
  radiusKm = 100,
  category = 'all',
  minElevation = 0,
  limit = 10,
}: NearbyQueryOptions): NearbyDestinationResult[] {
  return GOFA_DESTINATIONS.filter((d) => {
    if (category && category !== 'all' && d.category !== category) return false
    if (d.elevationMeters < minElevation) return false
    return true
  })
    .map((destination) => ({
      destination,
      distanceKm: haversineDistanceKm(
        lat,
        lng,
        destination.coordinates.lat,
        destination.coordinates.lng,
      ),
    }))
    .filter((item) => item.distanceKm <= radiusKm)
    .sort((a, b) => a.distanceKm - b.distanceKm)
    .slice(0, limit)
}

export function findNearbyBusinesses({
  lat,
  lng,
  radiusKm = 100,
  businessType = 'all',
  verifiedOnly = false,
  limit = 20,
}: NearbyBusinessQueryOptions): NearbyBusinessResult[] {
  return GOFA_BUSINESSES.filter((b) => {
    if (businessType && businessType !== 'all' && b.businessType !== businessType) {
      return false
    }
    if (verifiedOnly && b.verificationStatus !== 'bureau_verified') {
      return false
    }
    return true
  })
    .map((business) => ({
      business,
      distanceKm: haversineDistanceKm(
        lat,
        lng,
        business.coordinates.lat,
        business.coordinates.lng,
      ),
    }))
    .filter((item) => item.distanceKm <= radiusKm)
    .sort((a, b) => a.distanceKm - b.distanceKm)
    .slice(0, limit)
}
