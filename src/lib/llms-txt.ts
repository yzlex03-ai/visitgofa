import en from '../../messages/en.json'
import { GOFA_DESTINATIONS } from '@/data/gofa-destinations'
import { GOFA_CURATED_ITINERARIES } from '@/data/gofa-itineraries'
import { GOFA_STORIES } from '@/data/gofa-stories-events'
import { SITE_PAGES, sitePageText } from '@/data/gofa-site-pages'

// A plain-text map of VisitGofa for AI assistants (the llms.txt format:
// https://llmstxt.org). Nothing here is new text. Every line is a page's own
// title and the introduction or summary that the page itself shows, so an
// assistant that reads this file is pointed back to the pages and their
// sources. It lists the same pages as the sitemap, in English, and leaves out
// the sample directory, hidden stories and anything else the sitemap leaves out.

// One line each: a link may not span lines, and a stray line break would
// end a list item early.
const line = (text: string) => text.replace(/\s+/g, ' ').trim()

export function buildLlmsTxt(origin: string): string {
  const page = (path: string) => `${origin}/en${path}`
  const item = (title: string, path: string, summary: string) =>
    `- [${line(title)}](${page(path)}): ${line(summary)}`

  const out: string[] = [
    `# ${en.Brand.name}`,
    '',
    `> ${line(en.Brand.tagline)}. ${line(en.Home.subheadline)}`,
    '',
    `Every page is in English under ${origin}/en and in Amharic under ${origin}/am, at the same path.`,
    '',
    '## Places',
    '',
    ...GOFA_DESTINATIONS.map((d) => item(d.title.en, `/destinations/${d.slug}`, d.tagline.en)),
    '',
    '## Plan a trip',
    '',
    ...SITE_PAGES.map((p) => {
      const text = sitePageText(p, 'en')
      return item(text.title, p.path, text.summary)
    }),
    item(en.Map.heading, '/map', en.Map.subheading),
    item(en.Events.heading, '/events', en.Events.subheading),
    '',
    '## Sample itineraries',
    '',
    ...GOFA_CURATED_ITINERARIES.map((it) => item(it.title.en, `/plan/${it.slug}`, it.summary.en)),
    '',
    '## Stories',
    '',
    item(en.Stories.heading, '/stories', en.Stories.subheading),
    ...GOFA_STORIES.map((s) => item(s.title.en, `/stories/${s.slug}`, s.excerpt.en)),
    '',
  ]
  return out.join('\n')
}
