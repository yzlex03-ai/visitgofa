import type { Metadata } from 'next'
import Link from 'next/link'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import { tField } from '@/data/gofa-destinations'
import { PHOTO_CREDIT, getPhotosForPlace } from '@/data/gofa-photos'
import { getTravelPromises } from '@/data/gofa-promise'
import { ZonePhoto } from '@/components/ZonePhoto'
import { formatGregorian } from '@/lib/dates'
import { buildBreadcrumbJsonLd, buildCanonicalAlternates } from '@/lib/schema-org'
import type { AppLocale } from '@/i18n/routing'

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  const tPromise = await getTranslations({ locale, namespace: 'Promise' })
  return {
    title: `${tPromise('heading')} | VisitGofa`,
    description: tPromise('intro'),
    alternates: buildCanonicalAlternates(locale as AppLocale, '/plan/travel-with-care'),
  }
}

// The market photo: people and everyday life, which most of the promise is about.
const PHOTO_PLACE = 'sawla-highland-skyline-and-market'

export default async function TravelWithCarePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  const typedLocale = locale as AppLocale
  setRequestLocale(typedLocale)
  const tPromise = await getTranslations('Promise')
  const tBrand = await getTranslations('Brand')
  const tPlan = await getTranslations('PlanHub')
  const tDest = await getTranslations('Destination')
  const promises = getTravelPromises()
  const photo = getPhotosForPlace(PHOTO_PLACE).hero

  const breadcrumbJsonLd = buildBreadcrumbJsonLd(typedLocale, [
    { name: tBrand('name'), path: '' },
    { name: tPlan('heading'), path: '/plan' },
    { name: tPromise('heading'), path: '/plan/travel-with-care' },
  ])

  return (
    <main className="mx-auto max-w-7xl px-4 py-14 [overflow-wrap:anywhere] sm:px-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <div className="grid gap-10 md:grid-cols-12">
        <div className="md:col-span-7">
          <h1 className="font-display text-4xl font-normal text-gofa-ink sm:text-5xl">{tPromise('heading')}</h1>
          <p className="mt-4 max-w-3xl text-lg leading-relaxed text-gofa-slate">{tPromise('intro')}</p>

          <section aria-labelledby="promise-heading" className="mt-10">
            <h2 id="promise-heading" className="font-display text-2xl font-normal text-gofa-ink">
              {tPromise('promiseHeading')}
            </h2>
            <ol className="mt-6 space-y-6">
              {promises.map((promise, i) => (
                <li key={i} className="grid grid-cols-[2.5rem_1fr] gap-3 border-t border-gofa-hair pt-5">
                  <span aria-hidden="true" className="font-display text-3xl leading-none text-gofa-terracotta">
                    {i + 1}
                  </span>
                  <div>
                    <p className="text-lg leading-relaxed text-gofa-ink">{tField(promise.text, typedLocale)}</p>
                    <p className="mt-1 text-sm text-gofa-slate">
                      {tPromise('sourceLabel')}:{' '}
                      <Link
                        href={`/${typedLocale}/plan?topic=${promise.topic}#travel-tips`}
                        className="inline-flex min-h-11 items-center font-semibold text-gofa-forest underline decoration-gofa-stripe underline-offset-4"
                      >
                        {tField(promise.guideTitle, typedLocale)}
                      </Link>
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </section>

          <Link
            href={`/${typedLocale}/plan#travel-tips`}
            className="mt-8 inline-flex min-h-11 items-center font-semibold text-gofa-forest underline decoration-gofa-stripe underline-offset-4"
          >
            {tPromise('allTipsLink')}
          </Link>
        </div>

        {photo && (
          <figure data-photo={photo.id} className="md:col-span-5">
            <ZonePhoto
              photo={photo}
              alt={tField(photo.alt, typedLocale)}
              // 5 of 12 columns from 768 px in a page at most 1280 px wide;
              // the full width less 16 px padding each side on phones.
              sizes="(min-width: 1280px) 500px, (min-width: 768px) 40vw, calc(100vw - 32px)"
              priority
              card
              className="aspect-[2/1] h-auto w-full object-cover"
            />
            <figcaption className="mt-2 text-xs leading-relaxed text-gofa-slate">
              {tDest('photoBy')} {tField(PHOTO_CREDIT, typedLocale)} ·{' '}
              <time dateTime={photo.postedOn}>{formatGregorian(photo.postedOn, typedLocale)}</time> ·{' '}
              <a href={photo.postUrl} className="underline underline-offset-4">
                {tDest('photoOriginal')}
              </a>
            </figcaption>
          </figure>
        )}
      </div>
    </main>
  )
}
