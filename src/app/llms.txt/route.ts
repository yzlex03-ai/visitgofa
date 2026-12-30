import { buildLlmsTxt } from '@/lib/llms-txt'
import { SITE_URL } from '@/lib/search-policy'

// Built once at deploy time. Like the sitemap, it stays empty (here, missing)
// until the site has a verified public address.
export const dynamic = 'force-static'

export function GET() {
  if (!SITE_URL) return new Response('Not found\n', { status: 404, headers: { 'content-type': 'text/plain; charset=utf-8' } })
  return new Response(buildLlmsTxt(SITE_URL), {
    headers: { 'content-type': 'text/plain; charset=utf-8' },
  })
}
