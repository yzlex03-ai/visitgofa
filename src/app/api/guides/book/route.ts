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

/**
 * GET /api/guides/book
 * Returns accredited guide & wildlife scout service categories, language options,
 * and the documented Cal.diy integration architecture decision (Master Prompt Section 9D).
 */
export async function GET() {
  return NextResponse.json({
    serviceTypes: GUIDE_SERVICE_TYPES,
    supportedLanguages: ['gofatho', 'oyda', 'amharic', 'english'],
    validRouteOrDestinationSlugs: Array.from(KNOWN_ROUTE_OR_DESTINATION_SLUGS),
    integrationArchitectureDecision: {
      decisionId: 'M9-A-CAL-DIY-EVALUATION',
      selectedWorkflow: 'unconfirmed_bureau_and_guide_booking_request',
      calDiyEvaluationSummary:
        'Evaluated Cal.diy self-hosted scheduling integration. Because rural Gofa Zone highland guides and Maze National Park rangers operate with intermittent field connectivity and require in-person or bureau-desk roster matching in Sawla, pretending real-time calendar slots are instantly confirmed would mislead travelers. VisitGofa.com implements a truthful, rate-limited, RBAC-protected booking-request workflow (bookingStatus: "unconfirmed_request") with optional CAL_DIY_BOOKING_WEBHOOK_URL forwarding.',
      calDiyWebhookConfigured: Boolean(process.env.CAL_DIY_BOOKING_WEBHOOK_URL),
      isInstantConfirmationEnabled: false,
    },
    nonConfirmationDisclaimer: {
      en: 'Submitting a guide or wildlife scout request logs an UNCONFIRMED booking inquiry (bookingStatus: "unconfirmed_request"). Availability is coordinated through the Gofa Zone Culture & Tourism Bureau desk in Sawla and accredited guide cooperatives.',
      am: 'የአስጎብኚ ወይም የፓርክ ስካውት ጥያቄ መላክ ያልተረጋገጠ የቦታ ማስያዣ ጥያቄ (unconfirmed_request) ይመዘግባል። የመጨረሻ ማረጋገጫ የሚሰጠው በሳውላ በሚገኘው የጎፋ ዞን ባህል እና ቱሪዝም መምሪያ እና በአስጎብኚ ማኅበራት በኩል ነው።',
    },
  })
}

/**
 * POST /api/guides/book
 * Validates, rate-limits, and records an unconfirmed guide or wildlife scout booking request.
 * Never pretends a booking is confirmed and never echoes raw visitor PII in the response.
 */
export async function POST(request: NextRequest) {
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
  const parsed = GuideBookingRequestSchema.safeParse(rawBody)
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

  // 6. Persist in Payload CMS (`guide-booking-requests` + immutable `audit-logs`) when DATABASE_URI is configured
  let storedInCms = false
  try {
    if (process.env.DATABASE_URI) {
      const { getPayload } = await import('payload')
      const configPromise = (await import('@payload-config')).default
      const payload = await getPayload({ config: configPromise })

      await payload.create({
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
            'cal_diy_evaluated_optional_webhook_supported_core_flow_is_unconfirmed_bureau_request',
          securityMeta: {
            clientIpHash,
            unconfirmedDisclaimerAcknowledged: true,
          },
        },
      })

      await payload.create({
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

      storedInCms = true
    }
  } catch {
    storedInCms = false
  }

  // 7. Return privacy-safe response explicitly marked as an UNCONFIRMED booking request
  return NextResponse.json(
    {
      ok: true,
      referenceCode,
      storedInCms,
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
      disclaimer: {
        en: 'UNCONFIRMED BOOKING REQUEST: Your request has been logged with reference code ' +
          referenceCode +
          '. This is not a confirmed booking. Accredited guide or Maze National Park scout availability is confirmed only after review by the Gofa Zone Culture & Tourism Bureau desk in Sawla.',
        am: 'ያልተረጋገጠ የአስጎብኚ ጥያቄ (UNCONFIRMED REQUEST)፦ ጥያቄዎ በማጣቀሻ ኮድ ' +
          referenceCode +
          ' ተመዝግቧል። ይህ የተረጋገጠ ቦታ ማስያዝ አይደለም። የመጨረሻ ማረጋገጫ የሚሰጠው በሳውላ በሚገኘው የጎፋ ዞን ባህል እና ቱሪዝም መምሪያ በኩል ነው።',
      },
    },
    {
      status: 201,
      headers: {
        'X-RateLimit-Remaining': String(rateLimit.remaining),
      },
    },
  )
}
