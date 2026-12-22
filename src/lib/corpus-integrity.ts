import type { GofaKnowledgeChunk } from './rag'

type CorpusEntry = Pick<GofaKnowledgeChunk, 'entityType' | 'slug' | 'locale' | 'contentText'>

// Data integrity, not a liveness condition. An entity needs exactly one entry per language.
export function corpusHasCompletePairs(entries: readonly CorpusEntry[]): boolean {
  if (entries.length === 0) return false
  const pairs = new Map<string, Set<string>>()
  for (const { entityType, slug, locale, contentText } of entries) {
    if (!slug.trim() || !contentText.trim() || (locale !== 'en' && locale !== 'am')) {
      return false
    }
    const key = JSON.stringify([entityType, slug])
    const locales = pairs.get(key) ?? new Set<string>()
    if (locales.has(locale)) return false
    locales.add(locale)
    pairs.set(key, locales)
  }
  return Array.from(pairs.values()).every((locales) => locales.size === 2)
}
