import Link from 'next/link'
import type { Metadata } from 'next'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import { YouTubeEmbed } from '@/components/YouTubeEmbed'
import { buildBreadcrumbJsonLd, buildCanonicalAlternates } from '@/lib/schema-org'
import type { AppLocale } from '@/i18n/routing'

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'About' })
  return {
    title: `${t('heading')} | VisitGofa`,
    description: t('intro'),
    alternates: buildCanonicalAlternates(locale as AppLocale, '/about'),
  }
}

export default async function AboutPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  const typedLocale = locale as AppLocale
  setRequestLocale(typedLocale)
  const t = await getTranslations('About')
  const tBrand = await getTranslations('Brand')
  const tNav = await getTranslations('Nav')
  const breadcrumbJsonLd = buildBreadcrumbJsonLd(typedLocale, [
    { name: tBrand('name'), path: '' },
    { name: tNav('about'), path: '/about' },
  ])

  return (
    <main className="mx-auto max-w-4xl px-4 py-14 [overflow-wrap:anywhere] sm:px-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <h1 className="font-display text-4xl font-normal text-gofa-ink sm:text-5xl">{t('heading')}</h1>
      <p className="mt-4 text-lg leading-relaxed text-gofa-slate">{t('intro')}</p>

      <section aria-labelledby="people" className="mt-12">
        <h2 id="people" className="font-display text-2xl text-gofa-ink">{t('peopleHeading')}</h2>
        <p className="mt-3 leading-relaxed text-gofa-slate">{t('peopleBody')}</p>
      </section>

      <section aria-labelledby="history" className="mt-10">
        <h2 id="history" className="font-display text-2xl text-gofa-ink">{t('historyHeading')}</h2>
        <p className="mt-3 leading-relaxed text-gofa-slate">{t('historyBody')}</p>
        <Link
          href={`/${typedLocale}/culture`}
          className="mt-4 inline-flex min-h-11 items-center font-semibold text-gofa-forest underline decoration-gofa-stripe underline-offset-4"
        >
          {t('cultureLink')}
        </Link>
      </section>

      <section aria-labelledby="from-air" className="mt-10">
        <h2 id="from-air" className="font-display text-2xl text-gofa-ink">{t('fromAirHeading')}</h2>
        <p className="mt-3 text-gofa-slate">{t('fromAirBody')}</p>
        <figure className="mt-4">
          <YouTubeEmbed id="WJqCzejNHoo" title={t('fromAirHeading')} playLabel={t('videoPlay')} />
          <figcaption className="mt-2 text-sm text-gofa-slate">{t('videoBy')} Apex Ethiopia (Beakal JP)</figcaption>
        </figure>
      </section>

      <section aria-labelledby="site" className="mt-12 border-t border-gofa-hair pt-10">
        <h2 id="site" className="font-display text-2xl text-gofa-ink">{t('siteHeading')}</h2>
        <p className="mt-3 leading-relaxed text-gofa-slate">{t('siteBody')}</p>
      </section>

      <section id="sources" aria-labelledby="sources-heading" className="mt-10 scroll-mt-32">
        <h2 id="sources-heading" className="font-display text-2xl text-gofa-ink">{t('sourcesHeading')}</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-gofa-slate">
          {t('sourcesItems').split('|').map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </section>
    </main>
  )
}
