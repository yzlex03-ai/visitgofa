import Link from 'next/link'
import { getTranslations } from 'next-intl/server'
import {
  getCategoryBySlug,
  tField,
  type GofaDestination,
} from '@/data/gofa-destinations'
import type { AppLocale } from '@/i18n/routing'

export async function DestinationCard({
  destination,
  locale,
}: {
  destination: GofaDestination
  locale: AppLocale
}) {
  const tDest = await getTranslations('Destination')
  const category = getCategoryBySlug(destination.category)

  return (
    <article className="group flex flex-col justify-between border border-gofa-hair bg-gofa-paper transition-colors hover:border-gofa-emerald">
      <div>
        <div
          className="relative flex h-52 flex-col justify-between p-6 text-white"
          style={{ background: destination.heroGradient }}
        >
          <div className="flex items-center justify-between text-xs font-medium">
            <span className="bg-black/45 px-2.5 py-1 backdrop-blur-sm">
              {category ? tField(category.title, locale) : destination.category}
            </span>
            <span className="bg-black/45 px-2.5 py-1 font-mono backdrop-blur-sm">
              {destination.elevationMeters}m
            </span>
          </div>
          <div>
            <p className="text-xs font-medium text-white/85">
              {tField(destination.woreda, locale)}
            </p>
            <h3 className="mt-1 font-display text-2xl font-normal leading-snug text-white">
              {tField(destination.title, locale)}
            </h3>
          </div>
        </div>

        <div className="p-6">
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
          <span>
            {destination.distanceFromSawlaKm === 0
              ? tDest('atSawla')
              : `${destination.distanceFromSawlaKm} km · Sawla`}
          </span>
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
