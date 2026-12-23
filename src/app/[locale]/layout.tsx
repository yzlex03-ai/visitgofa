import { SITE_URL } from '@/lib/search-policy'
import type { Metadata } from 'next'
import localFont from 'next/font/local'
import { NextIntlClientProvider } from 'next-intl'
import { getMessages, setRequestLocale } from 'next-intl/server'
import { notFound } from 'next/navigation'
import { routing, type AppLocale } from '@/i18n/routing'
import { Navbar } from '@/components/Navbar'
import { Footer } from '@/components/Footer'
import { UmamiAnalytics } from '@/components/UmamiAnalytics'
import '../globals.css'

// One type family for both scripts, so English and Amharic look designed together.
// Two weights each keeps the download small on mobile data. The Ethiopic files
// are not preloaded, and they declare the Ethiopic letters as their
// unicode-range (the characters kept in the Amharic files; see
// src/fonts/README.md). Without it, any character the Latin files lack (an arrow,
// say) made English pages download an Ethiopic file just to look for it.
// Amharic pages fetch them as soon as the text needs them.
//
// The font files live in src/fonts (Noto, SIL Open Font License; see OFL.txt
// there), copied from the Fontsource packages. Building from local files means
// a build never depends on downloading fonts from Google, which failed three
// builds on Dec 22, 2026.
const serifLatin = localFont({
  src: [
    { path: '../../fonts/noto-serif-display-latin-400-normal.woff2', weight: '400', style: 'normal' },
    { path: '../../fonts/noto-serif-display-latin-600-normal.woff2', weight: '600', style: 'normal' },
  ],
  variable: '--font-serif-latin',
  display: 'swap',
})

const serifEthiopic = localFont({
  src: [
    { path: '../../fonts/noto-serif-ethiopic-amharic-400-normal.woff2', weight: '400', style: 'normal' },
    { path: '../../fonts/noto-serif-ethiopic-amharic-600-normal.woff2', weight: '600', style: 'normal' },
  ],
  variable: '--font-serif-ethiopic',
  display: 'swap',
  preload: false,
  declarations: [{ prop: 'unicode-range', value: 'U+1200-137F' }],
})

const sansLatin = localFont({
  src: [
    { path: '../../fonts/noto-sans-latin-400-normal.woff2', weight: '400', style: 'normal' },
    { path: '../../fonts/noto-sans-latin-600-normal.woff2', weight: '600', style: 'normal' },
  ],
  variable: '--font-sans-latin',
  display: 'swap',
})

const sansEthiopic = localFont({
  src: [
    { path: '../../fonts/noto-sans-ethiopic-amharic-400-normal.woff2', weight: '400', style: 'normal' },
    { path: '../../fonts/noto-sans-ethiopic-amharic-600-normal.woff2', weight: '600', style: 'normal' },
  ],
  variable: '--font-sans-ethiopic',
  display: 'swap',
  preload: false,
  declarations: [{ prop: 'unicode-range', value: 'U+1200-137F' }],
})

export const metadata: Metadata = {
  robots: SITE_URL ? undefined : { index: false, follow: false },
  title: 'VisitGofa — Gofa Zone travel guide',
  description:
    'Explore the highlands, living heritage, waterfalls, local hospitality, and cultural routes of Gofa Zone and Sawla in southwestern Ethiopia.',
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  if (!routing.locales.includes(locale as AppLocale)) {
    notFound()
  }

  const typedLocale = locale as AppLocale
  setRequestLocale(typedLocale)
  const messages = await getMessages()

  return (
    <html
      lang={typedLocale}
      className={`${serifLatin.variable} ${serifEthiopic.variable} ${sansLatin.variable} ${sansEthiopic.variable}`}
    >
      <body className="flex min-h-screen flex-col bg-gofa-paper text-gofa-ink">
        <UmamiAnalytics />
        <NextIntlClientProvider messages={messages}>
          <Navbar locale={typedLocale} />
          <div id="main-content" tabIndex={-1} className="flex-1 scroll-mt-40">
            {children}
          </div>
          <Footer locale={typedLocale} />
        </NextIntlClientProvider>
      </body>
    </html>
  )
}
