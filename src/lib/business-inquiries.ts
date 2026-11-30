import crypto from 'crypto'
import { z } from 'zod'
import type { GofaBusiness } from '@/data/gofa-businesses'

export type InquiryChannel =
  | 'whatsapp'
  | 'telegram'
  | 'email'
  | 'website'
  | 'structured_form'

/**
 * Strips HTML tags, angle brackets, and ASCII control characters from user input
 * so stored inquiries and pre-filled contact links cannot carry XSS or header-injection payloads.
 */
export function sanitizeInquiryText(input: string): string {
  return input
    .replace(/<[^>]*>/g, '')
    .replace(/[<>]/g, '')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim()
}

export const BusinessInquiryInputSchema = z.object({
  businessSlug: z
    .string()
    .trim()
    .min(2, 'Business slug is required.')
    .max(120)
    .regex(/^[a-z0-9-]+$/, 'Invalid business slug format.'),
  visitorName: z
    .string()
    .trim()
    .min(2, 'Please provide your name (at least 2 characters).')
    .max(120, 'Name cannot exceed 120 characters.')
    .transform(sanitizeInquiryText),
  visitorEmail: z
    .string()
    .trim()
    .toLowerCase()
    .email('Please provide a valid email address.')
    .max(160),
  visitorPhone: z
    .string()
    .trim()
    .max(40)
    .optional()
    .default('')
    .transform((v) => sanitizeInquiryText(v || '')),
  preferredChannel: z
    .enum(['whatsapp', 'telegram', 'email', 'website', 'structured_form'])
    .default('structured_form'),
  preferredLocale: z.enum(['en', 'am']).default('en'),
  travelDateWindow: z
    .string()
    .trim()
    .min(3, 'Please specify your target travel dates or season.')
    .max(80)
    .transform(sanitizeInquiryText),
  partySize: z.coerce
    .number()
    .int('Party size must be a whole number.')
    .min(1, 'Party size must be at least 1.')
    .max(50, 'For groups larger than 50, please submit a custom group request.'),
  message: z
    .string()
    .trim()
    .min(10, 'Please include a short inquiry message (at least 10 characters).')
    .max(1500, 'Inquiry message cannot exceed 1,500 characters.')
    .transform(sanitizeInquiryText),
  // Honeypot anti-bot field: legitimate forms leave this empty
  honeypotWebsite: z.string().optional().default(''),
})

export type ValidatedBusinessInquiryInput = z.infer<
  typeof BusinessInquiryInputSchema
>

export interface RateLimitCheckResult {
  allowed: boolean
  remaining: number
  retryAfterSeconds: number
}

const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000 // 10 minutes
const RATE_LIMIT_MAX_REQUESTS = 5

const ipSubmissionTimestamps = new Map<string, number[]>()

/**
 * Hashes the client IP using SHA-256 so raw visitor IP addresses are not stored in logs or database records.
 */
export function hashClientIdentifier(rawIp: string): string {
  const salt = process.env.PAYLOAD_SECRET || 'visitgofa-rate-limit-salt'
  return crypto
    .createHash('sha256')
    .update(`${salt}:${rawIp}`)
    .digest('hex')
    .slice(0, 24)
}

/**
 * Sliding-window rate limiter protecting /api/businesses/inquire from automated spam floods.
 */
export function checkInquiryRateLimit(
  clientKey: string,
  nowMs: number = Date.now(),
): RateLimitCheckResult {
  const windowStart = nowMs - RATE_LIMIT_WINDOW_MS
  const history = (ipSubmissionTimestamps.get(clientKey) ?? []).filter(
    (ts) => ts > windowStart,
  )

  if (history.length >= RATE_LIMIT_MAX_REQUESTS) {
    const oldestInWindow = history[0]
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((oldestInWindow + RATE_LIMIT_WINDOW_MS - nowMs) / 1000),
    )
    ipSubmissionTimestamps.set(clientKey, history)
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds,
    }
  }

  history.push(nowMs)
  ipSubmissionTimestamps.set(clientKey, history)

  return {
    allowed: true,
    remaining: Math.max(0, RATE_LIMIT_MAX_REQUESTS - history.length),
    retryAfterSeconds: 0,
  }
}

export function resetInquiryRateLimitStoreForTests(): void {
  ipSubmissionTimestamps.clear()
}

/**
 * Evaluates spam signals (filled honeypot field, excessive external URLs, or repetitive link spam).
 */
export function detectInquirySpam(input: {
  honeypotWebsite?: string
  message: string
}): { isSpam: boolean; reason?: string } {
  if (input.honeypotWebsite && input.honeypotWebsite.trim().length > 0) {
    return { isSpam: true, reason: 'honeypot_triggered' }
  }
  const urlMatches = input.message.match(/https?:\/\/[^\s]+/gi) ?? []
  if (urlMatches.length > 2) {
    return { isSpam: true, reason: 'excessive_urls_in_message' }
  }
  return { isSpam: false }
}

export interface VerifiedContactChannelLinks {
  isVerifiedBusiness: boolean
  recordType: GofaBusiness['recordType']
  verificationStatus: GofaBusiness['verificationStatus']
  availableChannels: InquiryChannel[]
  whatsappUrl: string | null
  telegramUrl: string | null
  mailtoUrl: string | null
  websiteUrl: string | null
  disclaimer: {
    en: string
    am: string
  }
}

const E164_PHONE_REGEX = /^\+?[1-9]\d{7,14}$/
const TELEGRAM_HANDLE_REGEX = /^[a-zA-Z0-9_]{5,32}$/

/**
 * Master Prompt Section 5D compliance:
 * "Ensure links use verified business contact details... Never expose private user data."
 *
 * Only generates external WhatsApp, Telegram, mailto, or website deep links when:
 * 1. The business is a verified partner (`recordType === 'verified_partner'` and `verificationStatus === 'bureau_verified'`).
 * 2. The contact field passes strict format validation (E.164 digits for WhatsApp, valid handle for Telegram, non-.invalid email, https:// URL).
 *
 * For sample/test records (`sample_test_record`), external contact deep links return `null`
 * so visitors are never directed to fabricated or unverified third-party endpoints.
 */
export function buildVerifiedContactChannelLinks(
  business: GofaBusiness,
  inquiryContext?: {
    travelDateWindow: string
    partySize: number
    message: string
    preferredLocale?: 'en' | 'am'
  },
): VerifiedContactChannelLinks {
  const isVerifiedBusiness =
    business.recordType === 'verified_partner' &&
    business.verificationStatus === 'bureau_verified'

  const availableChannels: InquiryChannel[] = []
  if (business.contact.inquiryEnabled) {
    availableChannels.push('structured_form')
  }

  let whatsappUrl: string | null = null
  let telegramUrl: string | null = null
  let mailtoUrl: string | null = null
  let websiteUrl: string | null = null

  const prefillText = inquiryContext
    ? encodeURIComponent(
        inquiryContext.preferredLocale === 'am'
          ? `ሰላም ${business.name.am}፣ በVisitGofa.com በኩል ለ${inquiryContext.travelDateWindow} (${inquiryContext.partySize} እንግዶች) መጠየቅ እፈልጋለሁ፦ ${inquiryContext.message}`
          : `Hello ${business.name.en}, I am inquiring via VisitGofa.com for ${inquiryContext.travelDateWindow} (${inquiryContext.partySize} guest(s)): ${inquiryContext.message}`,
      )
    : encodeURIComponent(
        `Hello ${business.name.en}, I found your listing on VisitGofa.com and would like to inquire about availability.`,
      )

  if (isVerifiedBusiness) {
    const rawWa = (business.contact.whatsappNumber ?? '').replace(/[\s()-]/g, '')
    if (rawWa && E164_PHONE_REGEX.test(rawWa)) {
      const digitsOnly = rawWa.replace(/^\+/, '')
      whatsappUrl = `https://wa.me/${digitsOnly}?text=${prefillText}`
      availableChannels.push('whatsapp')
    }

    const rawTg = (business.contact.telegramHandle ?? '').replace(/^@/, '').trim()
    if (rawTg && TELEGRAM_HANDLE_REGEX.test(rawTg)) {
      telegramUrl = `https://t.me/${rawTg}?text=${prefillText}`
      availableChannels.push('telegram')
    }

    const rawEmail = (business.contact.email ?? '').trim()
    if (
      rawEmail &&
      !rawEmail.endsWith('.invalid') &&
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(rawEmail)
    ) {
      const subject = encodeURIComponent(
        `VisitGofa.com Inquiry — ${business.name.en}`,
      )
      mailtoUrl = `mailto:${rawEmail}?subject=${subject}&body=${prefillText}`
      availableChannels.push('email')
    }

    const rawWeb = (business.contact.website ?? '').trim()
    if (rawWeb && /^https:\/\//i.test(rawWeb)) {
      websiteUrl = rawWeb
      availableChannels.push('website')
    }
  }

  const disclaimer = isVerifiedBusiness
    ? {
        en: 'Contact links connect directly to this Bureau-verified Gofa Zone business partner.',
        am: 'የመገናኛ አማራጮቹ በጎፋ ዞን ቱሪዝም ቢሮ ከተረጋገጠው ተቋም ጋር በቀጥታ ያገናኙዎታል።',
      }
    : {
        en: 'Sample / Test Listing: Direct WhatsApp, Telegram, and email handoff links are disabled until this business is verified by the Gofa Zone Tourism Bureau. Your structured inquiry is logged safely for workflow testing.',
        am: 'የሙከራ ዝርዝር (Sample Listing)፦ ይህ ተቋም በጎፋ ዞን ቱሪዝም ቢሮ እስኪረጋገጥ ድረስ ቀጥታ የዋትስአፕ፣ ቴሌግራም እና ኢሜይል አገናኞች ተዘግተዋል። ጥያቄዎ ለሙከራ ተመዝግቧል።',
      }

  return {
    isVerifiedBusiness,
    recordType: business.recordType,
    verificationStatus: business.verificationStatus,
    availableChannels,
    whatsappUrl,
    telegramUrl,
    mailtoUrl,
    websiteUrl,
    disclaimer,
  }
}

export function generateInquiryReferenceCode(): string {
  const randomHex = crypto.randomBytes(4).toString('hex').toUpperCase()
  const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, '')
  return `VG-INQ-${datePart}-${randomHex}`
}
