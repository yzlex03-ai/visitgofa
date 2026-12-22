import type { Metadata } from 'next'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import { buildBreadcrumbJsonLd, buildCanonicalAlternates } from '@/lib/schema-org'
import type { AppLocale } from '@/i18n/routing'

const REPO_ISSUES = 'https://github.com/yzlex03-ai/visitgofa/issues'
const TOURISM_DEPARTMENT_PAGE = 'https://www.facebook.com/profile.php?id=61587528870161'
const CONTACT_EMAIL = 'Visitgofa123@gmail.com'
const CONTACT_PHONE = '+251974994027'
const CONTACT_PHONE_DISPLAY = '+251 97 499 4027'

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'Contact' })
  return {
    title: `${t('heading')} | VisitGofa`,
    description: t('intro'),
    alternates: buildCanonicalAlternates(locale as AppLocale, '/contact'),
  }
}

export default async function ContactPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  const typedLocale = locale as AppLocale
  setRequestLocale(typedLocale)
  const t = await getTranslations('Contact')
  const tBrand = await getTranslations('Brand')
  const tNav = await getTranslations('Nav')
  const breadcrumbJsonLd = buildBreadcrumbJsonLd(typedLocale, [
    { name: tBrand('name'), path: '' },
    { name: tNav('contact'), path: '/contact' },
  ])

  const blocks = [
    { heading: t('siteHeading'), body: t('siteBody'), href: REPO_ISSUES, cta: t('siteCta') },
    { heading: t('travelHeading'), body: t('travelBody'), href: TOURISM_DEPARTMENT_PAGE, cta: t('travelCta') },
  ]

  return (
    <main className="mx-auto max-w-4xl px-4 py-14 [overflow-wrap:anywhere] sm:px-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <h1 className="font-display text-4xl font-normal text-gofa-ink sm:text-5xl">{t('heading')}</h1>
      <p className="mt-4 text-lg text-gofa-slate">{t('intro')}</p>
      <section aria-labelledby="contact-direct" className="mt-10 border-t-4 border-gofa-stripe bg-gofa-mist/60 p-6">
        <h2 id="contact-direct" className="font-display text-xl text-gofa-ink">{t('contactHeading')}</h2>
        <p className="mt-2 text-gofa-slate">{t('contactBody')}</p>
        <dl className="mt-4 grid gap-3 sm:grid-cols-[auto_1fr] sm:gap-x-6">
          <dt className="font-semibold text-gofa-ink">{t('emailLabel')}</dt>
          <dd>
            <a
              href={`mailto:${CONTACT_EMAIL.toLowerCase()}`}
              className="inline-flex min-h-11 items-center font-semibold text-gofa-forest underline decoration-gofa-stripe decoration-2 underline-offset-4"
            >
              {CONTACT_EMAIL}
            </a>
          </dd>
          <dt className="font-semibold text-gofa-ink">{t('phoneLabel')}</dt>
          <dd>
            <a
              href={`tel:${CONTACT_PHONE}`}
              dir="ltr"
              className="inline-flex min-h-11 items-center font-semibold text-gofa-forest underline decoration-gofa-stripe decoration-2 underline-offset-4"
            >
              {CONTACT_PHONE_DISPLAY}
            </a>
          </dd>
        </dl>
      </section>
      <div className="mt-6 grid gap-6 md:grid-cols-2">
        {blocks.map((block) => (
          <section key={block.href} className="border-t-4 border-gofa-emerald bg-gofa-mist/60 p-6">
            <h2 className="font-display text-xl text-gofa-ink">{block.heading}</h2>
            <p className="mt-2 text-gofa-slate">{block.body}</p>
            <a
              href={block.href}
              rel="noopener"
              className="mt-4 inline-flex min-h-11 items-center font-semibold text-gofa-forest underline decoration-gofa-stripe decoration-2 underline-offset-4"
            >
              {block.cta}
            </a>
          </section>
        ))}
      </div>
    </main>
  )
}
