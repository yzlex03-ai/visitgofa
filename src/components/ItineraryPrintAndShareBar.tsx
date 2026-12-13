'use client'

import React, { useState } from 'react'

export interface PrintAndShareLabels {
  printBtn: string
  shareBtn: string
  copiedNotice: string
}

export function ItineraryPrintAndShareBar({
  sharePath,
  shareTitle,
  labels,
}: {
  sharePath?: string
  shareTitle: string
  labels: PrintAndShareLabels
}) {
  const [copied, setCopied] = useState(false)

  const [manualLink, setManualLink] = useState<string>()

  const handlePrint = () => {
    if (typeof window !== 'undefined') {
      window.print()
    }
  }

  const handleShareOrCopy = async () => {
    if (typeof window === 'undefined') return
    const targetUrl = sharePath
      ? `${window.location.origin}${sharePath}`
      : window.location.href

    try {
      if (navigator.share) {
        await navigator.share({
          title: shareTitle,
          url: targetUrl,
        })
        return
      }
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') return
    }

    try {
      await navigator.clipboard.writeText(targetUrl)
      setManualLink(undefined)
      setCopied(true)
      setTimeout(() => setCopied(false), 3000)
    } catch {
      setManualLink(targetUrl)
    }
  }

  return (
    <div className="no-print flex flex-wrap items-center gap-3">
      <button
        type="button"
        onClick={handlePrint}
        className="border border-gofa-forest bg-gofa-paper px-3.5 py-2 text-xs font-semibold text-gofa-forest transition-colors hover:bg-gofa-forest hover:text-white"
      >
        ⎙ {labels.printBtn}
      </button>

      <button
        type="button"
        onClick={handleShareOrCopy}
        className="bg-gofa-emerald px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-gofa-forest"
      >
        {copied ? `✓ ${labels.copiedNotice}` : `🔗 ${labels.shareBtn}`}
      </button>

      {manualLink && (
        <input
          readOnly
          type="url"
          aria-label={labels.shareBtn}
          value={manualLink}
          onFocus={event => event.currentTarget.select()}
          className="w-full min-w-0 border border-gofa-hair p-2 text-sm text-gofa-ink"
        />
      )}
      <span className="sr-only" aria-live="polite">
        {copied ? labels.copiedNotice : ''}
      </span>
    </div>
  )
}
