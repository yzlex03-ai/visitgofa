'use client'

import { useState } from 'react'

// Shows YouTube's thumbnail and loads the player only when pressed, so a page
// with videos stays light on slow mobile data. The player is YouTube's own,
// which keeps the owner's name, link and view count.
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
    <div className="relative aspect-video w-full overflow-hidden bg-gofa-ink">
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
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={`https://i.ytimg.com/vi/${safeId}/hqdefault.jpg`}
            alt=""
            loading="lazy"
            className="absolute inset-0 h-full w-full object-cover opacity-90 transition-opacity group-hover:opacity-100"
          />
          <span className="relative inline-flex min-h-11 items-center gap-2 bg-gofa-forest px-5 font-semibold text-white">
            <span aria-hidden="true">▶</span>
            {playLabel}
            <span className="sr-only">: {title}</span>
          </span>
        </button>
      )}
    </div>
  )
}
