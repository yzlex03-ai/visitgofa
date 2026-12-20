// Posts from the Gofa Zone Facebook pages, through Meta's Graph API.
//
// Switched off until page access tokens are added in Vercel. A page admin
// creates them (see the setup notes in DEPLOYMENT_AND_OPERATIONS.md); they are
// never stored in the repository.
//
// Settings (Vercel environment variables):
//   FACEBOOK_FEED_ENABLED    "true" to switch the feed on
//   FB_PAGE_TOKEN_TOURISM    token for the Gofa Zone Tourism Department page
//   FB_PAGE_TOKEN_COMM       token for Gofa Zone Communication Affairs
//   FB_PAGE_TOKEN_GOFATV     token for Gofa TV
//   FACEBOOK_GRAPH_VERSION   Graph API version, e.g. v21.0

import { matchesGofaTopic } from './filter'

export interface FeedPost {
  id: string
  page: string
  message: string
  created: string
  url: string
}

const PAGES = [
  { name: 'Gofa Zone Tourism Department', tokenVar: 'FB_PAGE_TOKEN_TOURISM', filter: false },
  { name: 'Gofa Zone Communication Affairs', tokenVar: 'FB_PAGE_TOKEN_COMM', filter: true },
  { name: 'Gofa TV', tokenVar: 'FB_PAGE_TOKEN_GOFATV', filter: true },
] as const

export function facebookFeedEnabled() {
  return (
    process.env.FACEBOOK_FEED_ENABLED === 'true' &&
    PAGES.some((p) => Boolean(process.env[p.tokenVar]))
  )
}

function safePermalink(url: unknown): string | null {
  if (typeof url !== 'string') return null
  try {
    const u = new URL(url)
    return u.protocol === 'https:' && (u.hostname === 'www.facebook.com' || u.hostname === 'facebook.com')
      ? u.toString()
      : null
  } catch {
    return null
  }
}

/** Newest posts from the pages that have tokens. Never throws. */
export async function getLatestGofaPosts(limit = 6): Promise<FeedPost[]> {
  if (!facebookFeedEnabled()) return []
  const version = /^v\d+\.\d+$/.test(process.env.FACEBOOK_GRAPH_VERSION || '')
    ? process.env.FACEBOOK_GRAPH_VERSION
    : 'v21.0'

  const results = await Promise.all(
    PAGES.map(async (page) => {
      const token = process.env[page.tokenVar]
      if (!token) return []
      const url = new URL(`https://graph.facebook.com/${version}/me/posts`)
      url.searchParams.set('fields', 'id,message,created_time,permalink_url')
      url.searchParams.set('limit', '25')
      try {
        // The token goes in a header, so it never appears in logged URLs.
        const res = await fetch(url, {
          headers: { Authorization: `Bearer ${token}` },
          next: { revalidate: 6 * 60 * 60 },
        })
        if (!res.ok) return []
        const data = (await res.json()) as {
          data?: Array<{ id?: string; message?: string; created_time?: string; permalink_url?: string }>
        }
        return (data.data || []).flatMap((post) => {
          const link = safePermalink(post.permalink_url)
          if (!post.id || !post.message || !post.created_time || !link) return []
          if (page.filter && !matchesGofaTopic(post.message)) return []
          return [{ id: post.id, page: page.name, message: post.message, created: post.created_time, url: link }]
        })
      } catch {
        return []
      }
    }),
  )

  return results
    .flat()
    .sort((a, b) => Date.parse(b.created) - Date.parse(a.created))
    .slice(0, limit)
}
