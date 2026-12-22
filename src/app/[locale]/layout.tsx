import { SITE_URL } from '@/lib/search-policy'
import type { Metadata } from 'next'
import { Noto_Sans, Noto_Sans_Ethiopic, Noto_Serif_Display, Noto_Serif_Ethiopic } from 'next/font/google'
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
// are not preloaded: English pages never fetch them, and Amharic pages fetch
// them as soon as the text needs them.
const serifLatin = Noto_Serif_Display({
  subsets: ['latin'],
  weight: ['400', '600'],
  variable: '--font-serif-latin',
  display: 'swap',
})

const serifEthiopic = Noto_Serif_Ethiopic({
  subsets: ['ethiopic'],
  weight: ['400', '600'],
  variable: '--font-serif-ethiopic',
  display: 'swap',
  preload: false,
})

const sansLatin = Noto_Sans({
  subsets: ['latin'],
  weight: ['400', '600'],
  variable: '--font-sans-latin',
  display: 'swap',
})

const sansEthiopic = Noto_Sans_Ethiopic({
  subsets: ['ethiopic'],
  weight: ['400', '600'],
  variable: '--font-sans-ethiopic',
  display: 'swap',
  preload: false,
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
