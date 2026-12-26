// VisitGofa trip sheet, offline. This worker is registered only for
// /en/plan/saved and /am/plan/saved, so it sees no other page. It keeps a copy
// of the sheet and the files it needs, and serves them only when the network
// fails. The saved places themselves stay in the browser's own storage.
const CACHE = 'visitgofa-trip-sheet-v1'
const SHEETS = ['/en/plan/saved', '/am/plan/saved']

const keepable = (url) =>
  url.origin === self.location.origin &&
  (SHEETS.includes(url.pathname) || url.pathname.startsWith('/_next/static/'))

self.addEventListener('install', () => self.skipWaiting())

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      for (const key of await caches.keys()) {
        if (key.startsWith('visitgofa-trip-sheet-') && key !== CACHE) await caches.delete(key)
      }
      await self.clients.claim()
    })(),
  )
})

// The sheet sends the address of every file it loaded, so the first visit is
// enough. Files the sheet no longer uses are dropped, so old builds don't pile up.
self.addEventListener('message', (event) => {
  if (event.data?.type !== 'cache-trip-sheet' || !Array.isArray(event.data.urls)) return
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE)
      const wanted = new Set()
      for (const raw of event.data.urls.slice(0, 200)) {
        let url
        try {
          url = new URL(raw, self.location.origin)
        } catch {
          continue
        }
        if (!keepable(url) || url.search) continue
        wanted.add(url.href)
        if (await cache.match(url.href)) continue
        try {
          const response = await fetch(url.href, { credentials: 'same-origin' })
          if (response.ok && !response.redirected) await cache.put(url.href, response)
        } catch {
          // Offline now: the next visit tries again.
        }
      }
      for (const request of await cache.keys()) {
        if (!wanted.has(request.url) && !SHEETS.includes(new URL(request.url).pathname)) await cache.delete(request)
      }
    })(),
  )
})

self.addEventListener('fetch', (event) => {
  const { request } = event
  if (request.method !== 'GET') return
  const url = new URL(request.url)
  if (!keepable(url) || (url.search && !(request.mode === 'navigate' && SHEETS.includes(url.pathname)))) return
  const key = SHEETS.includes(url.pathname) ? url.origin + url.pathname : url.href
  event.respondWith(
    (async () => {
      try {
        const response = await fetch(request)
        if (response.ok && !response.redirected && SHEETS.includes(url.pathname)) {
          const cache = await caches.open(CACHE)
          await cache.put(key, response.clone())
        }
        return response
      } catch (error) {
        const copy = await caches.match(key)
        if (copy) return copy
        throw error
      }
    })(),
  )
})
