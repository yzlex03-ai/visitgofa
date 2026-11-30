import React from 'react'
import Script from 'next/script'

/**
 * Privacy-respecting Umami Analytics loader (Master Prompt Section 10C).
 * - Only loads when NEXT_PUBLIC_UMAMI_WEBSITE_ID and NEXT_PUBLIC_UMAMI_SCRIPT_URL are valid.
 * - Enforces data-do-not-track="true" and never exposes private server secrets.
 * - Gracefully renders nothing in offline/development environments or if analytics is unconfigured.
 */
export function UmamiAnalytics() {
  const websiteId = (process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID ?? '').trim()
  const scriptUrl = (process.env.NEXT_PUBLIC_UMAMI_SCRIPT_URL ?? '').trim()

  if (!websiteId || !scriptUrl || !/^https:\/\//i.test(scriptUrl)) {
    return null
  }

  return (
    <Script
      src={scriptUrl}
      data-website-id={websiteId}
      data-do-not-track="true"
      strategy="afterInteractive"
    />
  )
}
