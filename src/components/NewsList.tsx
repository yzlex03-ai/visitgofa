import { getTranslations } from 'next-intl/server'
import { tField } from '@/data/gofa-destinations'
import { NEWS_CATEGORY_LABELS, type GofaNewsItem } from '@/data/gofa-news'
import { formatDualDate } from '@/lib/dates'
import { YouTubeEmbed } from './YouTubeEmbed'
import type { AppLocale } from '@/i18n/routing'

// A dated list of news items, each credited to the office that issued it.
export async function NewsList({
  items,
  locale,
  headingLevel = 'h2',
  withVideos = false,
}: {
  items: GofaNewsItem[]
  locale: AppLocale
  headingLevel?: 'h2' | 'h3'
  withVideos?: boolean
}) {
  const t = await getTranslations('News')
  const Heading = headingLevel
  if (!items.length) return <p className="text-gofa-slate">{t('empty')}</p>

  return (
    <ol className="divide-y divide-gofa-hair border-y border-gofa-hair">
      {items.map((item) => (
        <li key={item.slug} id={item.slug} className="grid scroll-mt-32 gap-4 py-6 md:grid-cols-12">
          <div className="text-sm md:col-span-3">
            <time dateTime={item.date} className="font-semibold text-gofa-ink">
              {formatDualDate(item.date, locale, item.datePrecision)}
            </time>
            <p className="mt-1 font-semibold text-gofa-terracotta">
              {tField(NEWS_CATEGORY_LABELS[item.category], locale)}
            </p>
          </div>
          <div className="md:col-span-9">
            <Heading className="font-display text-xl text-gofa-ink">{tField(item.title, locale)}</Heading>
            <p className="mt-2 leading-relaxed text-gofa-slate">{tField(item.summary, locale)}</p>
            {item.note && <p className="mt-2 text-sm text-gofa-ochre">{tField(item.note, locale)}</p>}
            {withVideos && item.video && (
              <div className="mt-4 max-w-xl">
                <YouTubeEmbed id={item.video.youtubeId} title={tField(item.video.title, locale)} playLabel={t('videoPlay')} />
              </div>
            )}
            <p className="mt-3 text-sm text-gofa-slate">
              {t('sourceLabel')}: {tField(item.source.name, locale)} ·{' '}
              <a
                href={item.source.url}
                rel="noopener"
                className="font-semibold text-gofa-forest underline decoration-gofa-stripe underline-offset-4"
              >
                {t('readSource')}
              </a>
            </p>
          </div>
        </li>
      ))}
    </ol>
  )
}
