import { demoStorageEnabled, hostedDemoEnabled, readOnlyNotice, sampleInput, sampleNotice } from '@/lib/demo-storage'
import { NextRequest, NextResponse } from 'next/server'
import {
  GUIDE_SERVICE_TYPES,
  GuideBookingRequestSchema,
  checkGuideBookingRateLimit,
  generateGuideBookingReferenceCode,
} from '@/collections/GuideBookingRequests'
import { buildEditorialAuditEntry } from '@/collections/AuditLogs'
import { GOFA_DESTINATIONS } from '@/data/gofa-destinations'
import { GOFA_CURATED_ITINERARIES } from '@/data/gofa-itineraries'
import { GOFA_TRAIL_CORRIDORS } from '@/data/gofa-trails'
import { getRequestStorage } from '@/lib/request-storage'
import {
  detectInquirySpam,
  hashClientIdentifier,
} from '@/lib/business-inquiries'

function getClientIpHeader(request: NextRequest): string {
  const forwarded = request.headers.get('x-forwarded-for')
  if (forwarded) {
    return forwarded.split(',')[0].trim()
  }
  return request.headers.get('x-real-ip') ?? '127.0.0.1'
}

const KNOWN_ROUTE_OR_DESTINATION_SLUGS = new Set<string>([
  'custom-gofa-circuit',
  ...GOFA_DESTINATIONS.map((d) => d.slug),
  ...GOFA_CURATED_ITINERARIES.map((i) => i.slug),
  ...GOFA_TRAIL_CORRIDORS.map((t) => t.slug),
])

const localOnlyDisclaimer = {
  en: 'This demo saves requests locally. Nothing is sent to a guide or the Bureau, and no booking is confirmed.',
  am: 'ይህ የሙከራ ቅጽ ጥያቄዎን በስርዓቱ ውስጥ ብቻ ይመዘግባል። ጥያቄው ለአስጎብኚ ወይም ለቱሪዝም ቢሮ አይላክም፤ ቦታም አያስይዝም።',
}

/**
 * GET /api/guides/book
 * Returns the demo service categories, language options, and local-only request status.
 */
export async function GET() {
  const enabled = demoStorageEnabled()
  const hosted = hostedDemoEnabled()
  return NextResponse.json({
    serviceTypes: GUIDE_SERVICE_TYPES,
    supportedLanguages: ['gofatho', 'oyda', 'amharic', 'english'],
    validRouteOrDestinationSlugs: Array.from(KNOWN_ROUTE_OR_DESTINATION_SLUGS),
    integrationArchitectureDecision: {
      decisionId: 'M9-A-CAL-DIY-EVALUATION',
      selectedWorkflow: hosted ? 'synthetic_demo' : enabled ? 'unconfirmed_local_guide_request' : 'read_only_demo',
      calDiyEvaluationSummary: hosted ? sampleNotice.en : enabled ? 'Demo only. Requests are stored locally without any scheduling or forwarding integration.' : readOnlyNotice.en,
      calDiyWebhookConfigured: false,
      isInstantConfirmationEnabled: false,
    },
    nonConfirmationDisclaimer: hosted ? sampleNotice : enabled ? localOnlyDisclaimer : readOnlyNotice,
  })
}

/**
 * POST /api/guides/book
 * Validates, rate-limits, and records an unconfirmed guide or wildlife scout booking request.
 * Never pretends a booking is confirmed and never echoes raw visitor PII in the response.
 */
export async function POST(request: NextRequest) {
  if (!demoStorageEnabled()) {
    return NextResponse.json({
      ok: false,
      code: 'STORAGE_UNAVAILABLE',
      error: {
        en: 'This read-only demo cannot save your guide request.',
        am: 'ይህ የሙከራ ገጽ ጥያቄዎን አያስቀምጥም።',
      },
    }, { status: 503 })
  }
  const rawIp = getClientIpHeader(request)
  const clientIpHash = hashClientIdentifier(rawIp)

  // 1. Sliding-window IP rate limit (5 requests per 10 minutes)
  const rateLimit = checkGuideBookingRateLimit(clientIpHash)
  if (!rateLimit.allowed) {
    return NextResponse.json(
      {
        ok: false,
        code: 'RATE_LIMITED',
        error: {
          en: 'Too many guide booking requests from your connection. Please wait a few minutes and try again.',
          am: 'በአጭር ጊዜ ውስጥ ብዙ የአስጎብኚ ጥያቄዎች ተልከዋል። እባክዎ ከጥቂት ደቂቃዎች በኋላ እንደገና ይሞክሩ።',
        },
        retryAfterSeconds: rateLimit.retryAfterSeconds,
      },
      {
        status: 429,
        headers: {
          'Retry-After': String(rateLimit.retryAfterSeconds),
          'X-RateLimit-Remaining': '0',
        },
      },
    )
  }

  // 2. Parse JSON body safely
  let rawBody: unknown
  try {
    rawBody = await request.json()
  } catch {
    return NextResponse.json(
      {
        ok: false,
        code: 'INVALID_JSON',
        error: {
          en: 'Invalid JSON request payload.',
          am: 'ትክክለኛ ያልሆነ የጥያቄ መረጃ ቅርጸት።',
        },
      },
      { status: 400 },
    )
  }

  // 3. Validate with Zod schema
  const hosted = hostedDemoEnabled()
  const parsed = GuideBookingRequestSchema.safeParse(hosted ? sampleInput(rawBody, 'guide') : rawBody)
  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        code: 'VALIDATION_ERROR',
        error: {
          en: 'Please check the highlighted booking-request fields and try again.',
          am: 'እባክዎ የተሞሉትን የአስጎብኚ ጥያቄ መረጃዎች አረጋግጠው እንደገና ይሞክሩ።',
        },
        fieldErrors: parsed.error.flatten().fieldErrors,
      },
      { status: 400 },
    )
  }

  const input = parsed.data

  // 4. Honeypot & link-spam guard
  const spamCheck = detectInquirySpam({
    honeypotWebsite: input.honeypotWebsite,
    message: input.specialRequirements,
  })
  if (spamCheck.isSpam) {
    return NextResponse.json(
      {
        ok: false,
        code: 'SPAM_REJECTED',
        error: {
          en: 'Your submission triggered automated spam protection. Please remove external links and try again.',
          am: 'ጥያቄዎ በአውቶማቲክ የደህንነት መከላከያ ተገድቧል። እባክዎ ውጫዊ አገናኞችን አስወግደው ይሞክሩ።',
        },
      },
      { status: 422 },
    )
  }

  // 5. Verify target route or destination slug exists
  if (!KNOWN_ROUTE_OR_DESTINATION_SLUGS.has(input.targetRouteOrDestinationSlug)) {
    return NextResponse.json(
      {
        ok: false,
        code: 'ROUTE_OR_DESTINATION_NOT_FOUND',
        error: {
          en: 'The specified Gofa destination, itinerary, or trail corridor slug is not recognized.',
          am: 'የተጠቀሰው የጎፋ መዳረሻ ወይም የጉዞ መስመር አልተገኘም።',
        },
      },
      { status: 404 },
    )
  }

  const referenceCode = generateGuideBookingReferenceCode()

  // A guide request and its audit record are one atomic write.
  try {
    const payload = await getRequestStorage()
    const transactionID = await payload.db.beginTransaction()
    if (transactionID == null) {
      throw new Error('Guide request transactions are unavailable')
    }
    const req = { transactionID }

    try {
      await payload.create({
        req,
        collection: 'guide-booking-requests',
        overrideAccess: true,
        data: {
          referenceCode,
          serviceType: input.serviceType,
          targetRouteOrDestinationSlug: input.targetRouteOrDestinationSlug,
          requestedLanguages: input.requestedLanguages,
          visitorName: input.visitorName,
          visitorEmail: input.visitorEmail,
          visitorPhone: input.visitorPhone || undefined,
          preferredLocale: input.preferredLocale,
          targetStartDate: input.targetStartDate,
          durationDays: input.durationDays,
          partySize: input.partySize,
          specialRequirements: input.specialRequirements,
          bookingStatus: 'unconfirmed_request',
          integrationDecisionNote:
            'local_demo_only_no_external_handoff',
          securityMeta: {
            clientIpHash: hosted ? undefined : clientIpHash,
            unconfirmedDisclaimerAcknowledged: true,
          },
        },
      })

      await payload.create({
        req,
        collection: 'audit-logs',
        overrideAccess: true,
        data: buildEditorialAuditEntry({
          actionType: 'create',
          targetCollection: 'guide-booking-requests',
          targetDocumentSlug: referenceCode,
          actorRole: 'editor',
          previousStatus: 'none',
          newStatus: 'unconfirmed_request',
          summary: `Recorded unconfirmed guide booking request ${referenceCode} for ${input.targetRouteOrDestinationSlug}`,
          metadata: {
            serviceType: input.serviceType,
            durationDays: input.durationDays,
            partySize: input.partySize,
          },
        }),
      })
      await payload.db.commitTransaction(transactionID)
    } catch (error) {
      // Local API may already have rolled this back. Rollback is idempotent.
      await payload.db.rollbackTransaction(transactionID).catch(() => {})
      throw error
    }
  } catch {
    return NextResponse.json(
      {
        ok: false,
        code: 'STORAGE_UNAVAILABLE',
        error: {
          en: 'We couldn’t save your guide request right now. Please try again later.',
          am: 'የአስጎብኚ ጥያቄዎን አሁን ማስቀመጥ አልተቻለም። እባክዎ ቆይተው እንደገና ይሞክሩ።',
        },
      },
      { status: 503 },
    )
  }

  // 7. Return privacy-safe response explicitly marked as an UNCONFIRMED booking request
  return NextResponse.json(
    {
      ok: true,
      referenceCode,
      storedInCms: true,
      demo: hosted,
      isConfirmedBooking: false,
      bookingStatus: 'unconfirmed_request',
      requestSummary: {
        serviceType: input.serviceType,
        targetRouteOrDestinationSlug: input.targetRouteOrDestinationSlug,
        requestedLanguages: input.requestedLanguages,
        targetStartDate: input.targetStartDate,
        durationDays: input.durationDays,
        partySize: input.partySize,
        preferredLocale: input.preferredLocale,
      },
      disclaimer: hosted ? sampleNotice : localOnlyDisclaimer,
    },
    {
      status: 201,
      headers: {
        'X-RateLimit-Remaining': String(rateLimit.remaining),
      },
    },
  )
}
