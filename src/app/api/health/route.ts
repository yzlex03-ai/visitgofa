import { NextResponse } from 'next/server'
import { buildGofaKnowledgeCorpus } from '@/lib/rag'
import { runGofaAiEvaluationSuite } from '@/data/ai-eval-dataset'
import { AMHARIC_LINGUISTIC_REVIEW_FLAGS } from '@/data/amharic-linguistic-review'

/**
 * GET /api/health
 * Production healthcheck and environment readiness probe for Coolify, Docker, and monitoring.
 * Never exposes secret values or connection strings.
 */
export async function GET() {
  const corpus = buildGofaKnowledgeCorpus()
  const enChunks = corpus.filter((c) => c.locale === 'en').length
  const amChunks = corpus.filter((c) => c.locale === 'am').length
  const aiEval = runGofaAiEvaluationSuite()

  const envReadiness = {
    databaseUriConfigured: Boolean(process.env.DATABASE_URI),
    payloadSecretConfigured: Boolean(
      process.env.PAYLOAD_SECRET &&
        process.env.PAYLOAD_SECRET !== 'replace-with-32-byte-random-hex',
    ),
    serverUrlConfigured: Boolean(process.env.NEXT_PUBLIC_SERVER_URL),
    s3StorageConfigured: Boolean(
      process.env.S3_BUCKET &&
        process.env.S3_ACCESS_KEY_ID &&
        process.env.S3_SECRET_ACCESS_KEY &&
        process.env.S3_ENDPOINT,
    ),
    umamiAnalyticsConfigured: Boolean(
      process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID &&
        process.env.NEXT_PUBLIC_UMAMI_SCRIPT_URL,
    ),
  }

  const healthy =
    enChunks === 43 &&
    amChunks === 43 &&
    aiEval.allPassed &&
    AMHARIC_LINGUISTIC_REVIEW_FLAGS.length >= 12

  return NextResponse.json(
    {
      status: healthy ? 'healthy' : 'degraded',
      service: 'visitgofa.com',
      region: 'Gofa Zone, South Ethiopia Regional State (Capital: Sawla)',
      timestamp: new Date().toISOString(),
      locales: ['en', 'am'],
      architecture: {
        framework: 'Next.js 15 App Router + Payload CMS 3.0',
        databaseExtensionsRequired: ['postgis', 'pg_trgm', 'vector'],
        registeredCollectionsCount: 12,
        publicApiEndpointsCount: 10,
      },
      knowledgeAndAiIntegrity: {
        totalLocalizedChunks: corpus.length,
        englishEntities: enChunks,
        amharicEntities: amChunks,
        aiEvalBenchmarkTotal: aiEval.totalCases,
        aiEvalBenchmarkPassed: aiEval.passedCases,
        aiEvalAllPassed: aiEval.allPassed,
        amharicLinguisticReviewFlags: AMHARIC_LINGUISTIC_REVIEW_FLAGS.length,
      },
      environmentReadiness: envReadiness,
    },
    { status: healthy ? 200 : 503 },
  )
}
