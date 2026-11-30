import { NextRequest, NextResponse } from 'next/server'
import { GOFA_TRAIL_CORRIDORS, buildTrailGpxXml } from '@/data/gofa-trails'

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ slug: string }> },
) {
  const { slug } = await context.params
  const trail = GOFA_TRAIL_CORRIDORS.find(
    (t) => t.slug === slug || t.id === slug,
  )

  if (!trail) {
    return NextResponse.json({ error: 'Trail corridor not found' }, { status: 404 })
  }

  const gpxXml = buildTrailGpxXml(trail)

  return new NextResponse(gpxXml, {
    status: 200,
    headers: {
      'Content-Type': 'application/gpx+xml; charset=utf-8',
      'Content-Disposition': `attachment; filename="${trail.slug}.gpx"`,
    },
  })
}
