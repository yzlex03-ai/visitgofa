import type { Metadata } from 'next'
import { headers } from 'next/headers'
import { NextIntlClientProvider } from 'next-intl'
import { getMessages, setRequestLocale } from 'next-intl/server'
import { Footer } from '@/components/Footer'
import { Navbar } from '@/components/Navbar'
import { NotFoundContent } from '@/components/NotFoundContent'
import { routing, type AppLocale } from '@/i18n/routing'
import './globals.css'
import { fontVariables } from './fonts'

// The 404 page for addresses that match no page, and for place, trip, story
// and business pages that don't exist (their routes set dynamicParams = false).
// The server renders it in full, so <html lang> is right without JavaScript.
// A page that calls notFound() while rendering gets [locale]/not-found.tsx
// instead, which Next.js 15 only draws in the browser.
export const metadata: Metadata = {
  title: 'VisitGofa',
  robots: { index: false, follow: false },
}

export default async function GlobalNotFound() {
  // The next-intl middleware puts the address's language in this header.
  const requested = (await headers()).get('x-next-intl-locale')
  const locale: AppLocale = routing.locales.includes(requested as AppLocale)
    ? (requested as AppLocale)
    : routing.defaultLocale
  setRequestLocale(locale)
  const messages = await getMessages({ locale })

  return (
    <html lang={locale} className={fontVariables}>
      <body className="flex min-h-screen flex-col bg-gofa-paper text-gofa-ink">
        <NextIntlClientProvider locale={locale} messages={messages}>
          <Navbar locale={locale} />
          <div id="main-content" tabIndex={-1} className="flex-1 scroll-mt-40">
            <NotFoundContent locale={locale} />
          </div>
          <Footer locale={locale} />
        </NextIntlClientProvider>
      </body>
    </html>
  )
}
