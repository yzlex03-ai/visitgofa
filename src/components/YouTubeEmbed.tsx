'use client'

import { useState } from 'react'

// Loads nothing from YouTube until the visitor presses play, so a page with
// videos stays light on slow mobile data and makes no third-party request on
// arrival. The player is YouTube's own, which keeps the owner's name, link and
// view count.
export function YouTubeEmbed({
  id,
  title,
  playLabel,
}: {
  id: string
  title: string
  playLabel: string
}) {
  const [playing, setPlaying] = useState(false)
  const safeId = /^[A-Za-z0-9_-]{11}$/.test(id) ? id : null
  if (!safeId) return null

  return (
    <div className="relative aspect-video w-full overflow-hidden bg-gofa-forest">
      {playing ? (
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${safeId}?autoplay=1&rel=0`}
          title={title}
          allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          loading="lazy"
          referrerPolicy="strict-origin-when-cross-origin"
          className="absolute inset-0 h-full w-full border-0"
        />
      ) : (
        <button
          type="button"
          onClick={() => setPlaying(true)}
          className="group absolute inset-0 flex h-full w-full items-center justify-center focus-visible:outline focus-visible:outline-4 focus-visible:-outline-offset-4 focus-visible:outline-gofa-stripe"
        >
          <span aria-hidden="true" className="absolute inset-x-0 top-0 h-1 bg-gofa-stripe" />
          <span className="absolute inset-x-6 bottom-5 line-clamp-2 text-left text-sm text-white/85">
            {title}
          </span>
          <span className="relative inline-flex min-h-11 items-center gap-2 bg-gofa-paper px-5 font-semibold text-gofa-forest">
            <span aria-hidden="true">▶</span>
            {playLabel}
            <span className="sr-only">: {title}</span>
          </span>
        </button>
      )}
    </div>
  )
}
