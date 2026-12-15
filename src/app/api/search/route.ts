import { NextRequest, NextResponse } from 'next/server'
import {
  buildGofaKnowledgeCorpus,
  buildPgVectorHybridSearchSql,
  sanitizeAssistantInput,
  searchDisclosure,
  searchGofaKnowledge,
  type KnowledgeEntityType,
} from '@/lib/rag'
import type { AppLocale } from '@/i18n/routing'

const VALID_ENTITY_TYPES = new Set<KnowledgeEntityType | 'all'>([
  'all',
  'destination',
  'category',
  'itinerary',
  'business',
  'trail',
  'seasonal_guide',
  'gateway_corridor',
  'story',
  'event',
  'practical_guide',
])

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)

  const rawQuery = searchParams.get('q') ?? ''
  const query = sanitizeAssistantInput(rawQuery).slice(0, 200)
  const rawLocale = searchParams.get('locale') ?? 'en'
  const locale: AppLocale = rawLocale === 'am' ? 'am' : 'en'

  const rawType = (searchParams.get('type') ?? 'all') as
    | KnowledgeEntityType
    | 'all'
  const entityType: KnowledgeEntityType | 'all' = VALID_ENTITY_TYPES.has(
    rawType,
  )
    ? rawType
    : 'all'

  const rawLimit = Number(searchParams.get('limit') ?? '12')
  const limit = Number.isNaN(rawLimit)
    ? 12
    : Math.min(Math.max(1, rawLimit), 30)

  const results = searchGofaKnowledge({
    query,
    locale,
    entityType,
    limit,
  })

  const corpusTotal = buildGofaKnowledgeCorpus().filter(
    (c) => c.locale === locale,
  ).length

  return NextResponse.json({
    query,
    locale,
    entityType,
    limit,
    totalIndexedForLocale: corpusTotal,
    count: results.length,
    pgvectorHybridSqlTemplate: buildPgVectorHybridSearchSql(),
    results: results.map(({ chunk, score, matchedTerms }) => ({
      id: chunk.id,
      entityType: chunk.entityType,
      slug: chunk.slug,
      locale: chunk.locale,
      title: chunk.title,
      summary: chunk.summary,
      canonicalPath: chunk.canonicalPath,
      recordType: chunk.recordType,
      verificationStatus: chunk.verificationStatus,
      disclosure: searchDisclosure(chunk),
      score,
      matchedTerms,
      metadata: chunk.metadata,
    })),
  })
}
