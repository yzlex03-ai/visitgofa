import type { Metadata } from 'next'
import Link from 'next/link'
import { ClothStripe } from '@/components/ClothStripe'
import { YouTubeEmbed } from '@/components/YouTubeEmbed'
import { formatDualDate } from '@/lib/dates'
import { notFound } from 'next/navigation'
import { getTranslations } from 'next-intl/server'
import { GOFA_STORIES, getStoryBySlug } from '@/data/gofa-stories-events'
import { getDestinationBySlug, tField } from '@/data/gofa-destinations'
import {
  buildBreadcrumbJsonLd,
  buildCanonicalAlternates,
  buildStoryJsonLd,
} from '@/lib/schema-org'
import { DestinationCard } from '@/components/DestinationCard'
import { routing, type AppLocale } from '@/i18n/routing'

// Only the listed pages exist. Any other address gets the server-rendered
// 404 in app/global-not-found.tsx, with the right <html lang>.
export const dynamicParams = false

// The locale layout has no static params of its own, so list both languages
// here too: with dynamicParams = false, a page not listed in full is a 404.
export function generateStaticParams() {
  return routing.locales.flatMap((locale) => GOFA_STORIES.map((s) => ({ locale, slug: s.slug })))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>
}): Promise<Metadata> {
  const { locale, slug } = await params
  const typedLocale = locale as AppLocale
  const story = getStoryBySlug(slug)
  if (!story) {
    return { title: 'VisitGofa' }
  }
  return {
    title: `${tField(story.title, typedLocale)} | VisitGofa`,
    description: tField(story.excerpt, typedLocale),
    alternates: buildCanonicalAlternates(typedLocale, `/stories/${story.slug}`),
  }
}

export default async function StoryDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>
}) {
  const { locale, slug } = await params
  const typedLocale = locale as AppLocale
  const story = getStoryBySlug(slug)

  if (!story) {
    notFound()
  }

  const tBrand = await getTranslations('Brand')
  const tNav = await getTranslations('Nav')
  const tStories = await getTranslations('Stories')
  const jsonLd = buildStoryJsonLd(story, typedLocale)
  const breadcrumbJsonLd = buildBreadcrumbJsonLd(typedLocale, [
    { name: tBrand('name'), path: '' },
    { name: tNav('stories'), path: '/stories' },
    { name: tField(story.title, typedLocale), path: `/stories/${story.slug}` },
  ])
  const relatedDestinations = story.relatedDestinationSlugs
    .map((s) => getDestinationBySlug(s))
    .filter((d): d is NonNullable<typeof d> => Boolean(d))

  return (
    <main>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([jsonLd, breadcrumbJsonLd]),
        }}
      />
      <section className="bg-gofa-forest text-white">
        <div className="mx-auto max-w-4xl px-6 py-16 md:py-24">
          <Link
            href={`/${typedLocale}/stories`}
            className="text-xs font-semibold uppercase tracking-wider text-white/80 hover:text-white"
          >
            ← {tStories('backToStories')}
          </Link>
          <p className="mt-6 text-sm text-white/90">
            <time dateTime={story.publishedAt}>{formatDualDate(story.publishedAt, typedLocale)}</time> ·{' '}
            {story.readingTimeMinutes} {tStories('minutes')} · {tField(story.authorName, typedLocale)}
            <span className="block text-white/80">{tField(story.authorRole, typedLocale)}</span>
          </p>
          <h1 className="mt-3 font-display text-3xl font-normal leading-tight sm:text-5xl">
            {tField(story.title, typedLocale)}
          </h1>
          <p className="mt-5 text-lg leading-relaxed text-white/90">
            {tField(story.excerpt, typedLocale)}
          </p>
        </div>
        <ClothStripe />
      </section>

      <article className="mx-auto max-w-3xl px-6 py-16">
        <blockquote className="mb-10 border-l-4 border-gofa-emerald pl-6 font-display text-2xl italic leading-snug text-gofa-forest">
          “{tField(story.pullQuote, typedLocale)}”
        </blockquote>

        <div className="space-y-6 text-lg leading-relaxed text-gofa-slate">
          {story.bodyParagraphs.map((p, idx) => (
            <p key={idx}>{tField(p, typedLocale)}</p>
          ))}
        </div>

        {story.videos && story.videos.length > 0 && (
          <section aria-labelledby="story-videos" className="mt-12">
            <h2 id="story-videos" className="font-display text-2xl text-gofa-ink">{tStories('videosHeading')}</h2>
            <div className="mt-4 space-y-8">
              {story.videos.map((video) => (
                <figure key={video.youtubeId}>
                  <YouTubeEmbed id={video.youtubeId} title={tField(video.title, typedLocale)} playLabel={tStories('videoPlay')} />
                  <figcaption className="mt-2 text-sm text-gofa-slate">
                    {tField(video.title, typedLocale)} · {tStories('videoBy')} {video.channel}
                  </figcaption>
                </figure>
              ))}
            </div>
          </section>
        )}

        {story.sources && story.sources.length > 0 && (
          <section aria-labelledby="story-sources" className="mt-12 border-t border-gofa-hair pt-6">
            <h2 id="story-sources" className="font-semibold text-gofa-forest">{tStories('sourcesHeading')}</h2>
            <ul className="mt-2 space-y-1 text-sm text-gofa-slate">
              {story.sources.map((src) => (
                <li key={src.url}>
                  <a href={src.url} rel="noopener" className="underline underline-offset-4">{src.label}</a>
                </li>
              ))}
            </ul>
          </section>
        )}
      </article>

      {relatedDestinations.length > 0 && (
        <section className="border-t border-gofa-hair bg-gofa-mist/60 py-16">
          <div className="mx-auto max-w-7xl px-6">
            <h2 className="font-display text-2xl font-normal text-gofa-ink sm:text-3xl">
              {tStories('relatedPlaces')}
            </h2>
            <div className="mt-8 grid gap-8 md:grid-cols-2">
              {relatedDestinations.map((dest) => (
                <DestinationCard
                  key={dest.slug}
                  destination={dest}
                  locale={typedLocale}
                />
              ))}
            </div>
          </div>
        </section>
      )}
    </main>
  )
}
