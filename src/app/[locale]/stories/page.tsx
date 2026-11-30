import type { Metadata } from 'next'
import Link from 'next/link'
import { getTranslations } from 'next-intl/server'
import { GOFA_STORIES } from '@/data/gofa-stories-events'
import { tField } from '@/data/gofa-destinations'
import {
  buildBreadcrumbJsonLd,
  buildCanonicalAlternates,
} from '@/lib/schema-org'
import type { AppLocale } from '@/i18n/routing'

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  const typedLocale = locale as AppLocale
  const tStories = await getTranslations({ locale, namespace: 'Stories' })
  return {
    title: `${tStories('heading')} | VisitGofa.com`,
    description: tStories('subheading'),
    alternates: buildCanonicalAlternates(typedLocale, '/stories'),
  }
}

export default async function StoriesIndexPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  const typedLocale = locale as AppLocale
  const tBrand = await getTranslations('Brand')
  const tNav = await getTranslations('Nav')
  const tStories = await getTranslations('Stories')

  const breadcrumbJsonLd = buildBreadcrumbJsonLd(typedLocale, [
    { name: tBrand('name'), path: '' },
    { name: tNav('stories'), path: '/stories' },
  ])

  return (
    <main className="mx-auto max-w-7xl px-6 py-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <div className="border-b border-gofa-hair pb-10">
        <p className="text-xs font-semibold uppercase tracking-widest text-gofa-terracotta">
          {tStories('kicker')}
        </p>
        <h1 className="mt-2 font-display text-4xl font-normal text-gofa-ink sm:text-5xl">
          {tStories('heading')}
        </h1>
        <p className="mt-4 max-w-2xl text-base text-gofa-slate">
          {tStories('subheading')}
        </p>
      </div>

      <div className="mt-12 grid gap-10 lg:grid-cols-3">
        {GOFA_STORIES.map((story) => (
          <article
            key={story.slug}
            className="group flex flex-col justify-between border border-gofa-hair bg-gofa-paper transition-colors hover:border-gofa-emerald"
          >
            <div>
              <div
                className="flex h-48 flex-col justify-between p-6 text-white"
                style={{ background: story.heroGradient }}
              >
                <div className="flex items-center justify-between text-xs font-medium">
                  <span className="bg-black/45 px-2.5 py-1 backdrop-blur-sm">
                    {story.publishedAt}
                  </span>
                  <span className="bg-black/45 px-2.5 py-1 font-mono backdrop-blur-sm">
                    {story.readingTimeMinutes} min
                  </span>
                </div>
                <p className="text-xs font-medium text-white/85">
                  {tField(story.authorName, typedLocale)}
                </p>
              </div>

              <div className="p-6">
                <h2 className="font-display text-2xl font-normal leading-snug text-gofa-ink group-hover:text-gofa-forest">
                  {tField(story.title, typedLocale)}
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-gofa-slate">
                  {tField(story.excerpt, typedLocale)}
                </p>
              </div>
            </div>

            <div className="border-t border-gofa-hair px-6 py-4">
              <Link
                href={`/${typedLocale}/stories/${story.slug}`}
                className="text-xs font-semibold text-gofa-forest group-hover:underline"
              >
                {tStories('readStory')} →
              </Link>
            </div>
          </article>
        ))}
      </div>
    </main>
  )
}
