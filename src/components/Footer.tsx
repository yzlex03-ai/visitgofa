import Link from 'next/link'
import { getTranslations } from 'next-intl/server'
import { GOFA_CATEGORIES, tField } from '@/data/gofa-destinations'
import type { AppLocale } from '@/i18n/routing'

export async function Footer({ locale }: { locale: AppLocale }) {
  const tBrand = await getTranslations('Brand')
  const tFooter = await getTranslations('Footer')
  const tCat = await getTranslations('Categories')

  return (
    <footer className="border-t border-gofa-hair bg-gofa-mist text-gofa-ink">
      <div className="mx-auto grid max-w-7xl gap-10 px-6 py-16 md:grid-cols-12">
        <div className="md:col-span-5">
          <p className="font-display text-2xl font-semibold text-gofa-forest">
            {tBrand('name')}
          </p>
          <p className="mt-1 text-xs font-medium text-gofa-terracotta">
            {tBrand('region')}
          </p>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-gofa-slate">
            {tFooter('about')}
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link
              href={`/${locale}/plan`}
              className="inline-block bg-gofa-forest px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-gofa-emerald"
            >
              {tFooter('plannerLink')} →
            </Link>
            <Link
              href={`/${locale}/directory`}
              className="inline-block border border-gofa-forest px-3.5 py-2 text-xs font-semibold text-gofa-forest transition-colors hover:bg-gofa-forest hover:text-white"
            >
              {tFooter('directoryLink')} →
            </Link>
            <Link
              href={`/${locale}/assistant`}
              className="inline-block border border-gofa-terracotta px-3.5 py-2 text-xs font-semibold text-gofa-terracotta transition-colors hover:bg-gofa-terracotta hover:text-white"
            >
              {tFooter('assistantLink')} →
            </Link>
            <Link
              href={`/${locale}/practical`}
              className="inline-block border border-gofa-hair bg-gofa-paper px-3.5 py-2 text-xs font-semibold text-gofa-ink transition-colors hover:border-gofa-emerald"
            >
              {tFooter('practicalLink')} →
            </Link>
          </div>
        </div>

        <div className="md:col-span-3">
          <p className="text-xs font-semibold uppercase tracking-wider text-gofa-forest">
            {tCat('allDestinations')}
          </p>
          <ul className="mt-4 space-y-2.5 text-sm text-gofa-slate">
            {GOFA_CATEGORIES.map((cat) => (
              <li key={cat.slug}>
                <Link
                  href={`/${locale}/categories/${cat.slug}`}
                  className="transition-colors hover:text-gofa-forest"
                >
                  {tField(cat.title, locale)}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="md:col-span-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-gofa-forest">
            {tFooter('hubTitle')}
          </p>
          <p className="mt-4 text-sm leading-relaxed text-gofa-slate">
            {tFooter('hubBody')}
          </p>
          <div className="mt-6 border-t border-gofa-hair pt-4 text-xs text-gofa-slate">
            {tFooter('copyright')}
          </div>
        </div>
      </div>
    </footer>
  )
}
