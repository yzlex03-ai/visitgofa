import type { Metadata } from 'next'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import { getLatestNews } from '@/data/gofa-news'
import { NewsList } from '@/components/NewsList'
import { YouTubeEmbed } from '@/components/YouTubeEmbed'
import { getLatestGofaVideos } from '@/lib/feeds/youtube'
import { getLatestGofaPosts } from '@/lib/feeds/facebook'
import { formatDualDate } from '@/lib/dates'
import { buildBreadcrumbJsonLd, buildCanonicalAlternates } from '@/lib/schema-org'
import type { AppLocale } from '@/i18n/routing'

// Feeds refresh at most every six hours.
export const revalidate = 21600

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'News' })
  return {
    title: `${t('heading')} | VisitGofa`,
    description: t('intro'),
    alternates: buildCanonicalAlternates(locale as AppLocale, '/news'),
  }
}

export default async function NewsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  const typedLocale = locale as AppLocale
  setRequestLocale(typedLocale)
  const t = await getTranslations('News')
  const tBrand = await getTranslations('Brand')
  const tNav = await getTranslations('Nav')
  const [videos, posts] = await Promise.all([getLatestGofaVideos(4), getLatestGofaPosts(6)])

  const breadcrumbJsonLd = buildBreadcrumbJsonLd(typedLocale, [
    { name: tBrand('name'), path: '' },
    { name: tNav('news'), path: '/news' },
  ])

  return (
    <main className="mx-auto max-w-5xl px-4 py-14 [overflow-wrap:anywhere] sm:px-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <header className="pb-10">
        <p className="text-sm font-semibold text-gofa-terracotta">{t('kicker')}</p>
        <h1 className="mt-2 font-display text-4xl font-normal text-gofa-ink sm:text-5xl">{t('heading')}</h1>
        <p className="mt-4 max-w-3xl text-lg leading-relaxed text-gofa-slate">{t('intro')}</p>
      </header>

      <NewsList items={getLatestNews()} locale={typedLocale} withVideos />

      {videos.length > 0 && (
        <section aria-labelledby="videos-heading" className="mt-16">
          <h2 id="videos-heading" className="font-display text-3xl font-normal text-gofa-ink">
            {t('latestVideosHeading')}
          </h2>
          <p className="mt-2 text-sm text-gofa-slate">{t('latestVideosSub')}</p>
          <ul className="mt-6 grid gap-8 md:grid-cols-2">
            {videos.map((video) => (
              <li key={video.id}>
                <YouTubeEmbed id={video.id} title={video.title} playLabel={t('videoPlay')} />
                <p className="mt-2 font-semibold text-gofa-ink" lang="und">{video.title}</p>
                <p className="text-sm text-gofa-slate">
                  {video.channel} ·{' '}
                  <time dateTime={video.published}>
                    {formatDualDate(video.published.slice(0, 10), typedLocale)}
                  </time>
                </p>
              </li>
            ))}
          </ul>
        </section>
      )}

      {posts.length > 0 && (
        <section aria-labelledby="facebook-heading" className="mt-16">
          <h2 id="facebook-heading" className="font-display text-3xl font-normal text-gofa-ink">
            {t('facebookHeading')}
          </h2>
          <p className="mt-2 text-sm text-gofa-slate">{t('facebookSub')}</p>
          <ul className="mt-6 divide-y divide-gofa-hair border-y border-gofa-hair">
            {posts.map((post) => (
              <li key={post.id} className="py-5">
                <p className="text-sm text-gofa-slate">
                  {post.page} ·{' '}
                  <time dateTime={post.created}>{formatDualDate(post.created.slice(0, 10), typedLocale)}</time>
                </p>
                <p className="mt-2 line-clamp-4 whitespace-pre-line text-gofa-ink" lang="und">
                  {post.message}
                </p>
                <a
                  href={post.url}
                  rel="noopener"
                  className="mt-2 inline-flex min-h-11 items-center font-semibold text-gofa-forest underline decoration-gofa-stripe underline-offset-4"
                >
                  {t('readSource')}
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}
    </main>
  )
}
