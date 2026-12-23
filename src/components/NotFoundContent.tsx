import Link from 'next/link'
import { getTranslations } from 'next-intl/server'
import type { AppLocale } from '@/i18n/routing'

// The "page not found" message, with ways back to the homepage and Search.
export async function NotFoundContent({ locale }: { locale: AppLocale }) {
  const t = await getTranslations({ locale, namespace: 'NotFound' })
  const tNav = await getTranslations({ locale, namespace: 'Nav' })

  return (
    <main className="mx-auto max-w-3xl px-4 py-20 [overflow-wrap:anywhere] sm:px-6">
      <h1 className="font-display text-4xl font-normal text-gofa-ink sm:text-5xl">{t('heading')}</h1>
      <p className="mt-4 text-lg leading-relaxed text-gofa-slate">{t('body')}</p>
      <ul className="mt-8 flex flex-wrap gap-3">
        <li>
          <Link
            href={`/${locale}`}
            className="inline-flex min-h-11 items-center bg-gofa-forest px-5 text-sm font-semibold text-white hover:bg-gofa-emerald"
          >
            {t('home')}
          </Link>
        </li>
        <li>
          <Link
            href={`/${locale}/search`}
            className="inline-flex min-h-11 items-center border border-gofa-hair px-5 text-sm font-semibold text-gofa-ink hover:border-gofa-emerald"
          >
            {tNav('search')}
          </Link>
        </li>
      </ul>
    </main>
  )
}
