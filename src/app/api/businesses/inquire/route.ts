import { demoStorageEnabled, hostedDemoEnabled, readOnlyNotice, sampleInput, sampleNotice } from '@/lib/demo-storage'
import { NextRequest, NextResponse } from 'next/server'
import { getBusinessBySlug } from '@/data/gofa-businesses'
import { getRequestStorage } from '@/lib/request-storage'
import {
  BusinessInquiryInputSchema,
  buildVerifiedContactChannelLinks,
  checkInquiryRateLimit,
  detectInquirySpam,
  generateInquiryReferenceCode,
  hashClientIdentifier,
} from '@/lib/business-inquiries'

function getClientIpHeader(request: NextRequest): string {
  const forwarded = request.headers.get('x-forwarded-for')
  if (forwarded) {
    return forwarded.split(',')[0].trim()
  }
  return request.headers.get('x-real-ip') ?? '127.0.0.1'
}

/**
 * GET /api/businesses/inquire?slug=<businessSlug>
 * Returns the public inquiry readiness and verified contact channel metadata for a business.
 * Never exposes private visitor inquiries or unverified contact details.
 */
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const slug = (searchParams.get('slug') ?? '').trim()

  if (!slug) {
    return NextResponse.json(
      {
        error: 'Query parameter "slug" is required to inspect business inquiry channels.',
      },
      { status: 400 },
    )
  }

  const business = getBusinessBySlug(slug)
  if (!business) {
    return NextResponse.json(
      { error: 'Business listing not found.' },
      { status: 404 },
    )
  }

  const channels = buildVerifiedContactChannelLinks(business)

  return NextResponse.json({
    businessSlug: business.slug,
    name: business.name,
    inquiryEnabled: demoStorageEnabled() && business.contact.inquiryEnabled,
    recordType: channels.recordType,
    verificationStatus: channels.verificationStatus,
    isVerifiedBusiness: channels.isVerifiedBusiness,
    availableChannels: demoStorageEnabled() ? channels.availableChannels : [],
    directLinks: {
      whatsappUrl: channels.whatsappUrl,
      telegramUrl: channels.telegramUrl,
      mailtoUrl: channels.mailtoUrl,
      websiteUrl: channels.websiteUrl,
    },
    disclaimer: hostedDemoEnabled() ? sampleNotice : demoStorageEnabled() ? channels.disclaimer : readOnlyNotice,
  })
}

/**
 * POST /api/businesses/inquire
 * Server-side validated, rate-limited, spam-guarded inquiry endpoint.
 * Never echoes back raw visitor PII (email/phone) in the response body.
 */
export async function POST(request: NextRequest) {
  if (!demoStorageEnabled()) {
    return NextResponse.json({
      ok: false,
      code: 'STORAGE_UNAVAILABLE',
      error: {
        en: 'This read-only demo cannot save your inquiry.',
        am: 'ይህ የሙከራ ገጽ ጥያቄዎን አያስቀምጥም።',
      },
    }, { status: 503 })
  }
  const rawIp = getClientIpHeader(request)
  const clientIpHash = hashClientIdentifier(rawIp)

  // 1. Sliding-window rate limit check (5 requests per 10 minutes per IP hash)
  const rateLimit = checkInquiryRateLimit(clientIpHash)
  if (!rateLimit.allowed) {
    return NextResponse.json(
      {
        ok: false,
        code: 'RATE_LIMITED',
        error: {
          en: 'Too many inquiry requests from your connection. Please wait a few minutes and try again.',
          am: 'በአጭር ጊዜ ውስጥ ብዙ ጥያቄዎች ተልከዋል። እባክዎ ከጥቂት ደቂቃዎች በኋላ እንደገና ይሞክሩ።',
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

  // 3. Validate with Zod & sanitize fields
  const hosted = hostedDemoEnabled()
  const parsed = BusinessInquiryInputSchema.safeParse(hosted ? sampleInput(rawBody, 'inquiry') : rawBody)
  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        code: 'VALIDATION_ERROR',
        error: {
          en: 'Please check the highlighted form fields and try again.',
          am: 'እባክዎ የተሞሉትን መረጃዎች አረጋግጠው እንደገና ይሞክሩ።',
        },
        fieldErrors: parsed.error.flatten().fieldErrors,
      },
      { status: 400 },
    )
  }

  const input = parsed.data

  // 4. Honeypot & link-spam check
  const spamCheck = detectInquirySpam({
    honeypotWebsite: input.honeypotWebsite,
    message: input.message,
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

  // 5. Verify target business exists and accepts inquiries
  const business = getBusinessBySlug(input.businessSlug)
  if (!business) {
    return NextResponse.json(
      {
        ok: false,
        code: 'BUSINESS_NOT_FOUND',
        error: {
          en: 'The requested business listing could not be found.',
          am: 'የተጠየቀው የንግድ ተቋም ዝርዝር አልተገኘም።',
        },
      },
      { status: 404 },
    )
  }

  if (!business.contact.inquiryEnabled || (hosted && business.recordType !== 'sample_test_record')) {
    return NextResponse.json(
      {
        ok: false,
        code: 'INQUIRIES_DISABLED',
        error: {
          en: 'Online inquiries are currently disabled for this listing.',
          am: 'ለዚህ ተቋም የመስመር ላይ ጥያቄ መቀበያ ለጊዜው ዝግ ነው።',
        },
      },
      { status: 403 },
    )
  }

  // 6. Build verified-only contact handoff links (null for sample_test_record entries)
  const channels = buildVerifiedContactChannelLinks(business, {
    travelDateWindow: input.travelDateWindow,
    partySize: input.partySize,
    message: input.message,
    preferredLocale: input.preferredLocale,
  })

  const referenceCode = generateInquiryReferenceCode()

  // A receipt is issued only after the inquiry has been written.
  try {
    const payload = await getRequestStorage()

    await payload.create({
      collection: 'business-inquiries',
      overrideAccess: true,
      data: {
        referenceCode,
        businessSlug: business.slug,
        businessRecordType: business.recordType,
        visitorName: input.visitorName,
        visitorEmail: input.visitorEmail,
        visitorPhone: input.visitorPhone || undefined,
        preferredChannel: input.preferredChannel,
        preferredLocale: input.preferredLocale,
        travelDateWindow: input.travelDateWindow,
        partySize: input.partySize,
        message: input.message,
        status: 'received',
        securityMeta: {
          clientIpHash: hosted ? undefined : clientIpHash,
          channelVerifiedAtSubmission: channels.isVerifiedBusiness,
        },
      },
    })
  } catch {
    return NextResponse.json(
      {
        ok: false,
        code: 'STORAGE_UNAVAILABLE',
        error: {
          en: 'We couldn’t save your inquiry right now. Please try again later.',
          am: 'ጥያቄዎን አሁን ማስቀመጥ አልተቻለም። እባክዎ ቆይተው እንደገና ይሞክሩ።',
        },
      },
      { status: 503 },
    )
  }

  // 8. Return privacy-safe confirmation (no visitor email, phone, or raw IP echoed back)
  return NextResponse.json(
    {
      ok: true,
      referenceCode,
      storedInCms: true,
      demo: hosted,
      business: {
        slug: business.slug,
        name: business.name,
        recordType: channels.recordType,
        verificationStatus: channels.verificationStatus,
        isVerifiedBusiness: channels.isVerifiedBusiness,
      },
      inquirySummary: {
        preferredChannel: input.preferredChannel,
        preferredLocale: input.preferredLocale,
        travelDateWindow: input.travelDateWindow,
        partySize: input.partySize,
      },
      handoff: {
        availableChannels: channels.availableChannels,
        whatsappUrl: channels.whatsappUrl,
        telegramUrl: channels.telegramUrl,
        mailtoUrl: channels.mailtoUrl,
        websiteUrl: channels.websiteUrl,
        disclaimer: hosted ? sampleNotice : channels.disclaimer,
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
