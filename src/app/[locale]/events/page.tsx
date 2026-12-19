import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'
import Link from 'next/link'
import { GOFA_EVENTS } from '@/data/gofa-stories-events'
import { formatDualDate } from '@/lib/dates'
import { tField } from '@/data/gofa-destinations'
import {
  buildBreadcrumbJsonLd,
  buildCanonicalAlternates,
  buildEventJsonLd,
} from '@/lib/schema-org'
import type { AppLocale } from '@/i18n/routing'

// Re-evaluate expiry at request time, including across local midnight.
export const dynamic = 'force-dynamic'

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  const typedLocale = locale as AppLocale
  const tEvents = await getTranslations({ locale, namespace: 'Events' })
  return {
    title: `${tEvents('heading')} | VisitGofa`,
    description: tEvents('subheading'),
    alternates: buildCanonicalAlternates(typedLocale, '/events'),
  }
}

export default async function EventsPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  const typedLocale = locale as AppLocale
  const tBrand = await getTranslations('Brand')
  const tNav = await getTranslations('Nav')
  const tEvents = await getTranslations('Events')

  const now = new Date()
  const events = GOFA_EVENTS.map((ev) => ({
    ev,
    schedule: buildEventJsonLd(ev, typedLocale, now),
  }))
  const jsonLdList = events.map(({ schedule }) => schedule).filter(Boolean)
  const breadcrumbJsonLd = buildBreadcrumbJsonLd(typedLocale, [
    { name: tBrand('name'), path: '' },
    { name: tNav('events'), path: '/events' },
  ])

  return (
    <main className="mx-auto max-w-7xl px-6 py-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([...jsonLdList, breadcrumbJsonLd]),
        }}
      />
      <div className="border-b border-gofa-hair pb-10">
        <p className="text-sm font-semibold text-gofa-terracotta">
          {tEvents('kicker')}
        </p>
        <h1 className="mt-2 font-display text-4xl font-normal text-gofa-ink sm:text-5xl">
          {tEvents('heading')}
        </h1>
        <p className="mt-4 max-w-2xl text-base text-gofa-slate">
          {tEvents('subheading')}
        </p>
      </div>

      <div className="mt-12 space-y-8">
        {events.map(({ ev, schedule }) => (
          <article
            key={ev.slug}
            id={ev.slug}
            tabIndex={-1}
            className="grid scroll-mt-36 gap-6 border border-gofa-hair bg-gofa-paper p-8 md:grid-cols-12"
          >
            <div className="border-b border-gofa-hair pb-4 md:col-span-4 md:border-b-0 md:border-r md:pb-0 md:pr-6">
              <p className="text-sm font-semibold text-gofa-terracotta">
                {schedule ? (
                  <>
                    <time dateTime={ev.startDate}>{formatDualDate(ev.startDate, typedLocale)}</time>
                    {ev.endDate !== ev.startDate && (
                      <>
                        {' – '}
                        <time dateTime={ev.endDate}>{formatDualDate(ev.endDate, typedLocale)}</time>
                      </>
                    )}
                  </>
                ) : tEvents('unconfirmed')}
              </p>
              {!schedule && (
                <p className="mt-1 text-sm text-gofa-slate">{tField(ev.seasonWindow, typedLocale)}</p>
              )}
              <p className="mt-3 text-sm font-medium text-gofa-forest">
                {tField(ev.woreda, typedLocale)}
              </p>
              <p className="mt-1 text-xs text-gofa-slate">
                {schedule && tField(ev.venueName, typedLocale)}
              </p>
            </div>

            <div className="md:col-span-8">
              <h2 className="font-display text-2xl font-normal text-gofa-ink">
                {tField(ev.title, typedLocale)}
              </h2>
              <p className="mt-3 text-base leading-relaxed text-gofa-slate">
                {tField(ev.summary, typedLocale)}
              </p>
              <p className="mt-4 border-l-2 border-gofa-emerald pl-4 text-sm text-gofa-ink">
                <strong>{tEvents('visitorTip')}:</strong>{' '}
                {schedule ? tField(ev.visitorGuidance, typedLocale) : tEvents('checkLocally')}
              </p>
              {ev.storySlug && (
                <Link
                  href={`/${typedLocale}/stories/${ev.storySlug}`}
                  className="mt-4 inline-flex min-h-11 items-center font-semibold text-gofa-forest underline decoration-gofa-stripe underline-offset-4"
                >
                  {tEvents('readStory')}
                </Link>
              )}
            </div>
          </article>
        ))}
      </div>
    </main>
  )
}
