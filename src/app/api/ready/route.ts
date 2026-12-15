import { demoStorageEnabled, hostedDemoEnabled } from '@/lib/demo-storage'
import { NextResponse } from 'next/server'
import { Client } from 'pg'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

async function isDatabaseReady(connectionString: string): Promise<boolean> {
  const client = new Client({
    connectionString,
    connectionTimeoutMillis: hostedDemoEnabled() ? 5000 : 1500,
    query_timeout: 1500,
    statement_timeout: 1200,
  })
  // The short-lived probe intentionally does not surface driver details to callers.
  client.on('error', () => {})
  try {
    await client.connect()
    const result = await client.query<{ ready: boolean }>(`
      SELECT
        EXISTS (SELECT 1 FROM public.payload_migrations WHERE name = '20261212_100647_initial')
        AND to_regclass('public.categories') IS NOT NULL
        AND to_regclass('public.business_inquiries') IS NOT NULL
        AND to_regclass('public.guide_booking_requests') IS NOT NULL
        AND to_regclass('public.audit_logs') IS NOT NULL
        AND to_regclass('public.gofa_knowledge_chunks') IS NOT NULL
        AND to_regclass('public.gofa_spatial_poi_cache') IS NOT NULL
        AND (SELECT count(*) FROM pg_extension
          WHERE extname IN ('postgis', 'pg_trgm', 'vector')) = 3
        AS ready
    `)
    return result.rows[0]?.ready === true
  } catch {
    return false
  } finally {
    // Do not extend response time waiting for a failed network peer to close.
    void client.end().catch(() => {})
  }
}

export async function GET() {
  const uri = demoStorageEnabled() ? process.env.DATABASE_URI?.trim() : undefined
  const ready = uri ? await isDatabaseReady(uri).catch(() => false) : false
  return NextResponse.json(
    { status: ready ? 'ready' : 'unavailable' },
    {
      status: ready ? 200 : 503,
      headers: { 'Cache-Control': 'no-store' },
    },
  )
}
