import { NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'

// Container liveness: never restart the app because a dependency is unavailable.
export async function GET() {
  return NextResponse.json(
    { status: 'healthy' },
    { headers: { 'Cache-Control': 'no-store' } },
  )
}
