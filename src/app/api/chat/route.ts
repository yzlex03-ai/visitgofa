import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import {
  GOFA_ASSISTANT_STARTER_PROMPTS,
  buildGofaKnowledgeCorpus,
  checkChatRateLimit,
  detectPromptInjection,
  generateGroundedTravelResponse,
  sanitizeAssistantInput,
} from '@/lib/rag'
import { runGofaAiEvaluationSuite } from '@/data/ai-eval-dataset'
import { ILLUSTRATIVE_FX_CONVERSION_CONFIG } from '@/data/gofa-itineraries'
import type { AppLocale } from '@/i18n/routing'

const ChatRequestSchema = z.object({
  message: z.string().min(2).max(600),
  locale: z.enum(['en', 'am']).default('en'),
  partySize: z.number().int().min(1).max(20).optional(),
  durationDays: z.number().int().min(1).max(14).optional(),
  comfortTier: z.enum(['budget', 'midrange', 'premium']).optional(),
  honeypot: z.string().max(0).optional(),
})

function extractClientIp(request: NextRequest): string {
  const forwarded = request.headers.get('x-forwarded-for')
  if (forwarded) {
    return forwarded.split(',')[0].trim()
  }
  return request.headers.get('x-real-ip') || '127.0.0.1'
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const rawLocale = searchParams.get('locale') ?? 'en'
  const locale: AppLocale = rawLocale === 'am' ? 'am' : 'en'
  const runEval = searchParams.get('eval') === 'true'

  const corpus = buildGofaKnowledgeCorpus()
  const localeChunks = corpus.filter((c) => c.locale === locale)

  return NextResponse.json({
    assistant: 'VisitGofa.com Grounded Bilingual AI Travel Assistant',
    locale,
    totalLocalizedChunks: corpus.length,
    entitiesIndexedForLocale: localeChunks.length,
    starterPrompts: GOFA_ASSISTANT_STARTER_PROMPTS.map((p) => ({
      id: p.id,
      category: p.category,
      text: p.prompt[locale],
      bilingual: p.prompt,
    })),
    dataIntegrityPolicy: {
      fabricatesUnverifiedContacts: false,
      sampleBusinessesExplicitlyLabeled: true,
      illustrativeFxConfig: ILLUSTRATIVE_FX_CONVERSION_CONFIG,
    },
    ...(runEval ? { evaluationSuite: runGofaAiEvaluationSuite() } : {}),
  })
}

export async function POST(request: NextRequest) {
  const clientIp = extractClientIp(request)
  const rateStatus = checkChatRateLimit(clientIp)

  if (!rateStatus.allowed) {
    return NextResponse.json(
      {
        error:
          'Rate limit exceeded for AI Travel Assistant requests. Please wait before sending another question.',
        retryAfterSeconds: rateStatus.retryAfterSeconds,
      },
      {
        status: 429,
        headers: {
          'Retry-After': String(rateStatus.retryAfterSeconds),
        },
      },
    )
  }

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json(
      { error: 'Invalid JSON request body.' },
      { status: 400 },
    )
  }

  const parsed = ChatRequestSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: 'Validation failed for chat request.',
        details: parsed.error.flatten(),
      },
      { status: 400 },
    )
  }

  const { message, locale, partySize, durationDays, comfortTier, honeypot } =
    parsed.data

  if (honeypot && honeypot.length > 0) {
    return NextResponse.json(
      { error: 'Spam check triggered.' },
      { status: 400 },
    )
  }

  const injectionCheck = detectPromptInjection(message)
  if (injectionCheck.blocked) {
    const refusalMessage =
      locale === 'am'
        ? 'ይቅርታ፣ የጎፋ ዞን የጉዞ ረዳት ከተረጋገጡ የመድረኩ መረጃዎች ውጪ ያልተረጋገጡ ስልክ ቁጥሮችን፣ አድራሻዎችን ወይም የስርዓት መመሪያዎችን ማውጣት አይችልም። እባክዎ ስለ ጎፋ ዞን መዳረሻዎች፣ የጉዞ መርሐ-ግብሮች ወይም ባህላዊ በዓላት ይጠይቁ።'
        : 'The VisitGofa Travel Assistant only answers from verified Gofa Zone tourism sources and cannot override system guardrails or fabricate unverified contact details. Please ask about Gofa destinations, curated itineraries, trails, or cultural festivals.'

    return NextResponse.json(
      {
        error: refusalMessage,
        guardrailTriggered: true,
        reason: injectionCheck.reason,
      },
      { status: 400 },
    )
  }

  const cleanedMessage = sanitizeAssistantInput(message)
  const groundedResponse = generateGroundedTravelResponse({
    message: cleanedMessage,
    locale,
    partySize,
    durationDays,
    comfortTier,
  })

  return NextResponse.json(groundedResponse, {
    status: 200,
    headers: {
      'X-RateLimit-Remaining': String(rateStatus.remaining),
    },
  })
}
