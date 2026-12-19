// Latest videos from the Gofa Zone's own YouTube channels.
//
// Works without any key: each channel's public upload feed lists its newest
// 15 videos. With YOUTUBE_API_KEY set (YouTube Data API v3, free quota),
// channels given by @handle are resolved to their ids too.
//
// Settings (Vercel environment variables, all optional):
//   YOUTUBE_CHANNEL_IDS      comma-separated channel ids (UC...)
//   YOUTUBE_CHANNEL_HANDLES  comma-separated handles, e.g. @gofaTv (needs the key)
//   YOUTUBE_API_KEY          YouTube Data API v3 key, kept server-side only
//   YOUTUBE_FEED_ENABLED     set to "false" to switch the feed off

import { matchesGofaTopic } from './filter'

export interface FeedVideo {
  id: string
  title: string
  channel: string
  published: string
  url: string
}

// Gofa Zone Administration's channel, from the content review on 19 Dec 2026.
const DEFAULT_CHANNEL_IDS = ['UCgKe9JFh26pvwOLtKxGSUDQ']
const REVALIDATE_SECONDS = 6 * 60 * 60
const VIDEO_ID = /^[A-Za-z0-9_-]{11}$/
const CHANNEL_ID = /^UC[A-Za-z0-9_-]{22}$/

function list(value: string | undefined) {
  return (value || '').split(',').map((s) => s.trim()).filter(Boolean)
}

function decode(text: string) {
  return text
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .trim()
}

function tag(xml: string, name: string) {
  const match = xml.match(new RegExp(`<${name}[^>]*>([\\s\\S]*?)</${name}>`))
  return match ? decode(match[1]) : ''
}

/** Parses a YouTube channel feed. Exported for tests. */
export function parseChannelFeed(xml: string): FeedVideo[] {
  const channel = tag(xml.split('<entry>')[0] || '', 'title')
  return xml
    .split('<entry>')
    .slice(1)
    .map((entry) => {
      const id = tag(entry, 'yt:videoId')
      return {
        id,
        title: tag(entry, 'title'),
        channel: tag(entry, 'name') || channel,
        published: tag(entry, 'published'),
        url: `https://www.youtube.com/watch?v=${id}`,
      }
    })
    .filter((v) => VIDEO_ID.test(v.id) && v.title && !Number.isNaN(Date.parse(v.published)))
}

async function resolveHandles(handles: string[], key: string): Promise<string[]> {
  const ids: string[] = []
  for (const handle of handles) {
    const url = new URL('https://www.googleapis.com/youtube/v3/channels')
    url.searchParams.set('part', 'id')
    url.searchParams.set('forHandle', handle.startsWith('@') ? handle : `@${handle}`)
    url.searchParams.set('key', key)
    try {
      const res = await fetch(url, { next: { revalidate: 24 * 60 * 60 } })
      if (!res.ok) continue
      const data = (await res.json()) as { items?: Array<{ id?: string }> }
      const id = data.items?.[0]?.id
      if (id && CHANNEL_ID.test(id)) ids.push(id)
    } catch {
      // A failed lookup leaves that channel out; the page still renders.
    }
  }
  return ids
}

export function youtubeFeedEnabled() {
  return process.env.YOUTUBE_FEED_ENABLED !== 'false'
}

/**
 * Newest videos about Gofa from the configured channels, newest first.
 * Never throws: on any failure it returns what it could read.
 */
export async function getLatestGofaVideos(limit = 6): Promise<FeedVideo[]> {
  if (!youtubeFeedEnabled()) return []
  const configured = list(process.env.YOUTUBE_CHANNEL_IDS).filter((id) => CHANNEL_ID.test(id))
  const key = process.env.YOUTUBE_API_KEY
  const fromHandles = key ? await resolveHandles(list(process.env.YOUTUBE_CHANNEL_HANDLES), key) : []
  const channelIds = Array.from(new Set((configured.length ? configured : DEFAULT_CHANNEL_IDS).concat(fromHandles)))

  const results = await Promise.all(
    channelIds.map(async (id) => {
      try {
        const res = await fetch(`https://www.youtube.com/feeds/videos.xml?channel_id=${id}`, {
          next: { revalidate: REVALIDATE_SECONDS },
        })
        return res.ok ? parseChannelFeed(await res.text()) : []
      } catch {
        return []
      }
    }),
  )

  const seen = new Set<string>()
  return results
    .flat()
    .filter((v) => matchesGofaTopic(v.title))
    .filter((v) => (seen.has(v.id) ? false : (seen.add(v.id), true)))
    .sort((a, b) => Date.parse(b.published) - Date.parse(a.published))
    .slice(0, limit)
}
