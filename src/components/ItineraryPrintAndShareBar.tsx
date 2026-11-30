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
    } catch {
      // Fall back to clipboard copy if user cancels or Web Share fails
    }

    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(targetUrl)
        setCopied(true)
        setTimeout(() => setCopied(false), 3000)
      }
    } catch {
      setCopied(false)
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

      <span className="sr-only" aria-live="polite">
        {copied ? labels.copiedNotice : ''}
      </span>
    </div>
  )
}
