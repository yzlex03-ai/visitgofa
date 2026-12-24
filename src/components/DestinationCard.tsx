import Link from 'next/link'
import { getTranslations } from 'next-intl/server'
import {
  getCategoryBySlug,
  tField,
  type GofaDestination,
} from '@/data/gofa-destinations'
import { PHOTO_CREDIT, getPhotosForPlace } from '@/data/gofa-photos'
import type { AppLocale } from '@/i18n/routing'
import { ClothStripe } from './ClothStripe'
import { ZonePhoto } from './ZonePhoto'
import { formatGregorian } from '@/lib/dates'

export async function DestinationCard({
  destination,
  locale,
  headingLevel = 3,
  priority = false,
}: {
  destination: GofaDestination
  locale: AppLocale
  /** 2 where the cards sit straight under the page's h1, so no heading level is skipped. */
  headingLevel?: 2 | 3
  /** Only for the first card at the top of a list page, which is on screen at once. */
  priority?: boolean
}) {
  const Heading = headingLevel === 2 ? 'h2' : 'h3'
  const tDest = await getTranslations('Destination')
  const category = getCategoryBySlug(destination.category)
  const categoryLabel = category ? tField(category.title, locale) : destination.category
  // The place's main photo from the Tourism Department, when it has one.
  const { hero } = getPhotosForPlace(destination.slug)

  return (
    <article className="group flex flex-col justify-between border border-gofa-hair bg-gofa-paper transition-colors hover:border-gofa-emerald">
      <div>
        {hero ? (
          // Credited like every zone photo: the department, the date of the
          // post and a link to it (the visitor test checks each figure).
          <figure data-photo={hero.id}>
            <div className="relative h-48 overflow-hidden bg-gofa-forest">
              <ZonePhoto
                photo={hero}
                alt={tField(hero.alt, locale)}
                // One card is the full width on phones, half from 768 px and a
                // third from 1024 px, in a page at most 1280 px wide.
                sizes="(min-width: 1024px) 400px, (min-width: 768px) 50vw, calc(100vw - 32px)"
                priority={priority}
                card
                className="h-48 w-full object-cover transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
              />
              <span className="absolute left-4 top-4 bg-black/60 px-2.5 py-1 text-xs font-medium text-white">
                {categoryLabel}
              </span>
            </div>
            <ClothStripe />
            <figcaption className="px-6 pt-4 text-xs leading-relaxed text-gofa-slate">
              {tDest('photoBy')} {tField(PHOTO_CREDIT, locale)} ·{' '}
              <time dateTime={hero.postedOn}>{formatGregorian(hero.postedOn, locale)}</time> ·{' '}
              <a href={hero.postUrl} className="underline underline-offset-4">
                {tDest('photoOriginal')}
              </a>
            </figcaption>
          </figure>
        ) : (
          <div className="relative flex h-44 flex-col justify-between bg-gofa-forest p-6 text-white">
            <div className="flex items-center justify-between text-xs font-medium">
              <span className="bg-black/45 px-2.5 py-1 backdrop-blur-sm">
                {categoryLabel}
              </span>
            </div>
            <div>
              <p className="text-xs font-medium text-white/85">
                {tField(destination.woreda, locale)}
              </p>
              <Heading className="mt-1 font-display text-2xl font-normal leading-snug text-white">
                {tField(destination.title, locale)}
              </Heading>
            </div>
          </div>
        )}
        {!hero && <ClothStripe />}

        <div className="p-6">
          {hero && (
            <>
              <p className="text-xs font-medium text-gofa-slate">{tField(destination.woreda, locale)}</p>
              <Heading className="mb-3 mt-1 font-display text-2xl font-normal leading-snug text-gofa-ink">
                {tField(destination.title, locale)}
              </Heading>
            </>
          )}
          <p className="text-xs font-semibold text-gofa-terracotta">
            {tField(destination.tagline, locale)}
          </p>
          <p className="mt-3 text-sm leading-relaxed text-gofa-slate">
            {tField(destination.summary, locale)}
          </p>

        </div>
      </div>

      <div className="border-t border-gofa-hair px-6 py-4">
        <div className="flex items-center justify-between text-xs text-gofa-slate">
          <Link
            href={`/${locale}/destinations/${destination.slug}`}
            className="font-semibold text-gofa-forest underline-offset-4 group-hover:underline"
          >
            {tDest('viewDetails')} →
          </Link>
        </div>
      </div>
    </article>
  )
}
