import crypto from 'crypto'
import type { CollectionConfig } from 'payload'
import { z } from 'zod'
import {
  businessInquiryReadAccess,
  isAdmin,
  isAdminOrEditor,
  isAdminOrEditorField,
} from '../access/roles'
import { sanitizeInquiryText } from '../lib/business-inquiries'

export type GuideServiceType =
  | 'highland_heritage_guide'
  | 'maze_wildlife_scout'
  | '4x4_overland_driver_guide'
  | 'dunguze_artisan_interpreter'

export const GUIDE_SERVICE_TYPES: Array<{
  value: GuideServiceType
  label: { en: string; am: string }
}> = [
  {
    value: 'highland_heritage_guide',
    label: {
      en: 'Accredited Highland Trekking & Kawo Royal Heritage Guide (Bulki, Oyda, Demba Gofa)',
      am: 'እውቅና ያለው የተራራ እግር ጉዞ እና የካዎ ታሪክ አስጎብኚ (ቡልቂ፣ ኦይዳ፣ ደምባ ጎፋ)',
    },
  },
  {
    value: 'maze_wildlife_scout',
    label: {
      en: 'Maze National Park Ranger & Armed Wildlife Scout (Swayne’s Hartebeest Corridor)',
      am: 'የማዜ ብሔራዊ ፓርክ ስካውት እና የዱር እንስሳት አስጎብኚ (የቆርኪ መጠለያ)',
    },
  },
  {
    value: '4x4_overland_driver_guide',
    label: {
      en: 'High-Clearance 4x4 Overland Driver-Guide (Sawla, Melo Koza & Escarpment Tracks)',
      am: 'የ4x4 ተሽከርካሪ ሹፌር እና አስጎብኚ (ሳውላ፣ መሎ ኮዛ እና የተራራ መስመሮች)',
    },
  },
  {
    value: 'dunguze_artisan_interpreter',
    label: {
      en: 'Dunguze Weaving Cooperative & Cultural Market Interpreter (Sawla & Bulki)',
      am: 'የዱንጉዜ የሸማ ጥበብ ማኅበራት እና የባህል ገበያ አስተርጓሚ (ሳውላ እና ቡልቂ)',
    },
  },
]

export const GuideBookingRequestSchema = z.object({
  serviceType: z.enum([
    'highland_heritage_guide',
    'maze_wildlife_scout',
    '4x4_overland_driver_guide',
    'dunguze_artisan_interpreter',
  ]),
  targetRouteOrDestinationSlug: z
    .string()
    .trim()
    .min(2, 'Target destination or itinerary slug is required.')
    .max(120)
    .regex(/^[a-z0-9-]+$/, 'Invalid destination or itinerary slug format.'),
  requestedLanguages: z
    .array(z.enum(['gofatho', 'oyda', 'amharic', 'english']))
    .min(1, 'Select at least one interpretation language.')
    .default(['english', 'amharic']),
  visitorName: z
    .string()
    .trim()
    .min(2, 'Please provide your full name.')
    .max(120)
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
  preferredLocale: z.enum(['en', 'am']).default('en'),
  targetStartDate: z
    .string()
    .trim()
    .min(3, 'Please specify your target arrival date or season.')
    .max(80)
    .transform(sanitizeInquiryText),
  durationDays: z.coerce
    .number()
    .int()
    .min(1, 'Duration must be at least 1 day.')
    .max(21, 'For expeditions longer than 21 days, submit a custom bureau request.'),
  partySize: z.coerce
    .number()
    .int()
    .min(1, 'Party size must be at least 1 guest.')
    .max(30, 'For groups larger than 30 guests, contact the bureau desk in Sawla.'),
  specialRequirements: z
    .string()
    .trim()
    .min(10, 'Please include a short note on your planned route and trekking experience.')
    .max(1500)
    .transform(sanitizeInquiryText),
  honeypotWebsite: z.string().optional().default(''),
})

export type ValidatedGuideBookingRequestInput = z.infer<
  typeof GuideBookingRequestSchema
>

const GUIDE_BOOKING_WINDOW_MS = 10 * 60 * 1000
const GUIDE_BOOKING_MAX_REQUESTS = 5
const guideBookingRateStore = new Map<string, number[]>()

export function checkGuideBookingRateLimit(
  clientKey: string,
  nowMs: number = Date.now(),
): {
  allowed: boolean
  remaining: number
  retryAfterSeconds: number
} {
  const windowStart = nowMs - GUIDE_BOOKING_WINDOW_MS
  const history = (guideBookingRateStore.get(clientKey) ?? []).filter(
    (ts) => ts > windowStart,
  )

  if (history.length >= GUIDE_BOOKING_MAX_REQUESTS) {
    const oldest = history[0]
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((oldest + GUIDE_BOOKING_WINDOW_MS - nowMs) / 1000),
    )
    guideBookingRateStore.set(clientKey, history)
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds,
    }
  }

  history.push(nowMs)
  guideBookingRateStore.set(clientKey, history)
  return {
    allowed: true,
    remaining: Math.max(0, GUIDE_BOOKING_MAX_REQUESTS - history.length),
    retryAfterSeconds: 0,
  }
}

export function generateGuideBookingReferenceCode(): string {
  const randomHex = crypto.randomBytes(4).toString('hex').toUpperCase()
  const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, '')
  return `VG-GBR-${datePart}-${randomHex}`
}

/**
 * Master Prompt Section 9D compliance:
 * "Evaluate optional Cal.diy integration... Otherwise, provide a working inquiry and
 * booking-request workflow without pretending that bookings are confirmed. Document the
 * final integration decision."
 */
export const GuideBookingRequests: CollectionConfig = {
  slug: 'guide-booking-requests',
  admin: {
    useAsTitle: 'referenceCode',
    defaultColumns: [
      'referenceCode',
      'serviceType',
      'targetRouteOrDestinationSlug',
      'targetStartDate',
      'durationDays',
      'partySize',
      'bookingStatus',
      'createdAt',
    ],
    group: 'Editorial Governance',
    description:
      'Accredited local guide and Maze wildlife scout booking-request workflow. All submissions are recorded as unconfirmed requests until verified by the Gofa Zone Culture & Tourism Bureau desk in Sawla. Visitor PII is never publicly readable.',
  },
  access: {
    // Created server-side via POST /api/guides/book with overrideAccess after rate-limit & spam validation.
    create: isAdminOrEditor,
    read: businessInquiryReadAccess,
    update: isAdminOrEditor,
    delete: isAdmin,
  },
  fields: [
    {
      name: 'referenceCode',
      type: 'text',
      required: true,
      unique: true,
      index: true,
      admin: {
        readOnly: true,
        description:
          'Non-PII booking-request reference token returned to the traveler.',
      },
    },
    {
      type: 'row',
      fields: [
        {
          name: 'serviceType',
          type: 'select',
          required: true,
          index: true,
          options: [
            {
              label: 'Highland Trekking & Kawo Heritage Guide',
              value: 'highland_heritage_guide',
            },
            {
              label: 'Maze National Park Ranger & Wildlife Scout',
              value: 'maze_wildlife_scout',
            },
            {
              label: 'High-Clearance 4x4 Overland Driver-Guide',
              value: '4x4_overland_driver_guide',
            },
            {
              label: 'Dunguze Weaving & Cultural Market Interpreter',
              value: 'dunguze_artisan_interpreter',
            },
          ],
        },
        {
          name: 'targetRouteOrDestinationSlug',
          type: 'text',
          required: true,
          index: true,
        },
      ],
    },
    {
      name: 'requestedLanguages',
      type: 'select',
      hasMany: true,
      required: true,
      defaultValue: ['english', 'amharic'],
      options: [
        { label: 'Gofatho (ጎፋቶ)', value: 'gofatho' },
        { label: 'Oyda (ኦይዳኛ)', value: 'oyda' },
        { label: 'Amharic (አማርኛ)', value: 'amharic' },
        { label: 'English', value: 'english' },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'visitorName',
          type: 'text',
          required: true,
          maxLength: 120,
        },
        {
          name: 'visitorEmail',
          type: 'email',
          required: true,
        },
        {
          name: 'visitorPhone',
          type: 'text',
          maxLength: 40,
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'preferredLocale',
          type: 'select',
          required: true,
          defaultValue: 'en',
          options: [
            { label: 'English (en)', value: 'en' },
            { label: 'አማርኛ (am)', value: 'am' },
          ],
        },
        {
          name: 'targetStartDate',
          type: 'text',
          required: true,
          maxLength: 80,
        },
        {
          name: 'durationDays',
          type: 'number',
          required: true,
          min: 1,
          max: 21,
          defaultValue: 4,
        },
        {
          name: 'partySize',
          type: 'number',
          required: true,
          min: 1,
          max: 30,
          defaultValue: 2,
        },
      ],
    },
    {
      name: 'specialRequirements',
      type: 'textarea',
      required: true,
      maxLength: 1500,
    },
    {
      name: 'bookingStatus',
      type: 'select',
      required: true,
      defaultValue: 'unconfirmed_request',
      index: true,
      admin: {
        position: 'sidebar',
        description:
          'Never represent a request as a confirmed booking until the Bureau desk and accredited guide verify availability.',
      },
      options: [
        {
          label: 'Unconfirmed Request (Pending Bureau & Guide Matching)',
          value: 'unconfirmed_request',
        },
        {
          label: 'Under Review at Gofa Zone Tourism Bureau Desk',
          value: 'bureau_reviewing',
        },
        {
          label: 'Accredited Guide / Scout Matched (Awaiting Confirmation)',
          value: 'guide_matched',
        },
        {
          label: 'Archived / Closed',
          value: 'archived',
        },
        {
          label: 'Flagged as Spam',
          value: 'spam_blocked',
        },
      ],
    },
    {
      name: 'integrationDecisionNote',
      type: 'text',
      defaultValue:
        'cal_diy_evaluated_optional_webhook_supported_core_flow_is_unconfirmed_bureau_request',
      admin: {
        position: 'sidebar',
        readOnly: true,
      },
    },
    {
      name: 'securityMeta',
      type: 'group',
      label: 'Abuse & Non-Confirmation Disclosures',
      admin: {
        position: 'sidebar',
      },
      access: {
        read: isAdminOrEditorField,
        update: isAdminOrEditorField,
      },
      fields: [
        {
          name: 'clientIpHash',
          type: 'text',
          admin: {
            readOnly: true,
          },
        },
        {
          name: 'unconfirmedDisclaimerAcknowledged',
          type: 'checkbox',
          defaultValue: true,
          admin: {
            readOnly: true,
          },
        },
      ],
    },
  ],
}
