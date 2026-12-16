import { SITE_URL } from '@/lib/search-policy'
import type { Metadata } from 'next'
import { Fraunces, Plus_Jakarta_Sans, Noto_Sans_Ethiopic } from 'next/font/google'
import { NextIntlClientProvider } from 'next-intl'
import { getMessages, setRequestLocale } from 'next-intl/server'
import { notFound } from 'next/navigation'
import { routing, type AppLocale } from '@/i18n/routing'
import { Navbar } from '@/components/Navbar'
import { Footer } from '@/components/Footer'
import { UmamiAnalytics } from '@/components/UmamiAnalytics'
import '../globals.css'

const fraunces = Fraunces({
  subsets: ['latin'],
  variable: '--font-fraunces',
  display: 'swap',
})

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-jakarta',
  display: 'swap',
})

const ethiopic = Noto_Sans_Ethiopic({
  subsets: ['ethiopic'],
  variable: '--font-ethiopic',
  display: 'swap',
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
      className={`${fraunces.variable} ${jakarta.variable} ${ethiopic.variable}`}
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
