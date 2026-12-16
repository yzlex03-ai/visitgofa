'use client'

import { revealKeyboardFocus } from '@/lib/keyboard-focus'
import { useInvalidFieldFocus } from '@/lib/invalid-field-focus'
import React, { useRef, useState } from 'react'
import { GOFA_DESTINATIONS, tField } from '@/data/gofa-destinations'
import { GOFA_CURATED_ITINERARIES } from '@/data/gofa-itineraries'
import type { GuideServiceType } from '@/collections/GuideBookingRequests'
import type { AppLocale } from '@/i18n/routing'

export interface GuideBookingFormLabels {
  guideFormHeading: string
  guideFormSub: string
  guideUnconfirmedBadge: string
  guideServiceTypeLabel: string
  guideTargetRouteLabel: string
  guideCustomCircuitOption: string
  guideLanguagesLabel: string
  guideNameLabel: string
  guideEmailLabel: string
  guidePhoneLabel: string
  guideStartDateLabel: string
  guideStartDatePlaceholder: string
  guideDurationDaysLabel: string
  guidePartySizeLabel: string
  guideNotesLabel: string
  guideNotesPlaceholder: string
  guideSubmitBtn: string
  guideSubmittingBtn: string
  guideSuccessTitle: string
  guideReferenceCodeLabel: string
  guideErrorGeneric: string
  fieldErrorCheck: string
}

type GuideLanguageCode = 'gofatho' | 'oyda' | 'amharic' | 'english'

const SERVICE_OPTIONS: Array<{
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

const LANGUAGE_OPTIONS: Array<{
  code: GuideLanguageCode
  label: { en: string; am: string }
}> = [
  { code: 'gofatho', label: { en: 'Gofatho (ጎፋቶ)', am: 'ጎፋቶ (Gofatho)' } },
  { code: 'oyda', label: { en: 'Oyda (ኦይዳኛ)', am: 'ኦይዳኛ (Oyda)' } },
  { code: 'amharic', label: { en: 'Amharic (አማርኛ)', am: 'አማርኛ (Amharic)' } },
  { code: 'english', label: { en: 'English', am: 'እንግሊዝኛ (English)' } },
]

interface GuideBookingApiSuccess {
  ok: true
  referenceCode: string
  isConfirmedBooking: false
  bookingStatus: 'unconfirmed_request'
  disclaimer: {
    en: string
    am: string
  }
}

export function GuideBookingRequestForm({
  sampleOnly = false,
  locale,
  labels,
}: {
  sampleOnly?: boolean
  locale: AppLocale
  labels: GuideBookingFormLabels
}) {
  const [serviceType, setServiceType] = useState<GuideServiceType>(
    'highland_heritage_guide',
  )
  const [targetRouteOrDestinationSlug, setTargetRouteOrDestinationSlug] =
    useState<string>('custom-gofa-circuit')
  const [requestedLanguages, setRequestedLanguages] = useState<
    GuideLanguageCode[]
  >(['english', 'amharic', 'gofatho'])
  const [visitorName, setVisitorName] = useState('')
  const [visitorEmail, setVisitorEmail] = useState('')
  const [visitorPhone, setVisitorPhone] = useState('')
  const [targetStartDate, setTargetStartDate] = useState('')
  const [durationDays, setDurationDays] = useState<number>(4)
  const [partySize, setPartySize] = useState<number>(2)
  const [specialRequirements, setSpecialRequirements] = useState('')
  const [honeypotWebsite, setHoneypotWebsite] = useState('')

  const [submitting, setSubmitting] = useState(false)
  const [errorBanner, setErrorBanner] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({})
  const [result, setResult] = useState<GuideBookingApiSuccess | null>(null)
  const formRef = useRef<HTMLFormElement>(null)
  const requestInvalidFieldFocus = useInvalidFieldFocus(formRef, fieldErrors)

  const toggleLanguage = (lang: GuideLanguageCode) => {
    setRequestedLanguages((prev) => {
      if (prev.includes(lang)) {
        return prev.length > 1 ? prev.filter((l) => l !== lang) : prev
      }
      return [...prev, lang]
    })
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setSubmitting(true)
    setResult(null)
    setErrorBanner(null)
    setFieldErrors({})

    try {
      const response = await fetch('/api/guides/book', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(sampleOnly ? {
          demo: true, preferredLocale: locale, partySize, honeypotWebsite,
          serviceType, targetRouteOrDestinationSlug, requestedLanguages, durationDays,
        } : {
          serviceType,
          targetRouteOrDestinationSlug,
          requestedLanguages,
          visitorName,
          visitorEmail,
          visitorPhone,
          preferredLocale: locale,
          targetStartDate,
          durationDays,
          partySize,
          specialRequirements,
          honeypotWebsite,
        }),
      })

      const payload = await response.json()

      if (!response.ok || !payload.ok) {
        const localizedMsg =
          payload?.error?.[locale] ||
          payload?.error?.en ||
          labels.guideErrorGeneric
        setErrorBanner(localizedMsg)
        if (payload?.fieldErrors) {
          requestInvalidFieldFocus()
          setFieldErrors(
            locale === 'am'
              ? Object.fromEntries(
                  Object.keys(payload.fieldErrors).map((field) => [
                    field,
                    [labels.fieldErrorCheck],
                  ]),
                )
              : payload.fieldErrors,
          )
        }
        return
      }

      setResult(payload as GuideBookingApiSuccess)
    } catch {
      setErrorBanner(labels.guideErrorGeneric)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="border border-gofa-hair bg-gofa-paper p-3 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gofa-hair pb-5">
        <div>
          <h2 className="font-display text-2xl font-normal text-gofa-ink sm:text-3xl">
            {labels.guideFormHeading}
          </h2>
          <p className="mt-1.5 max-w-3xl text-xs leading-relaxed text-gofa-slate">
            {labels.guideFormSub}
          </p>
        </div>
        <span className="border border-amber-800/40 bg-amber-900/15 px-3 py-1 text-xs font-semibold text-amber-950">
          {labels.guideUnconfirmedBadge}
        </span>
      </div>

      {errorBanner && (
        <div
          role="alert"
          aria-live="assertive"
          className="mt-5 border border-red-700/50 bg-red-50 p-3.5 text-xs font-medium text-red-900"
        >
          {errorBanner}
        </div>
      )}

      <form
        ref={formRef}
        onSubmit={handleSubmit}
        onFocus={revealKeyboardFocus}
        className="demo-form mt-6 space-y-5 text-sm"
        noValidate
      >
        {/* Honeypot anti-bot field */}
        <div className="hidden" aria-hidden="true">
          <label htmlFor="guide-booking-hp-website">Website</label>
          <input
            id="guide-booking-hp-website"
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={honeypotWebsite}
            onChange={(e) => setHoneypotWebsite(e.target.value)}
          />
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label
              htmlFor="guide-service-type"
              className="block text-xs font-semibold text-gofa-ink"
            >
              {labels.guideServiceTypeLabel} *
            </label>
            <select
              id="guide-service-type"
              value={serviceType}
              onChange={(e) =>
                setServiceType(e.target.value as GuideServiceType)
              }
              className="mt-1.5 w-full border border-gofa-hair bg-gofa-paper px-3 py-2.5 text-xs text-gofa-ink focus:border-gofa-emerald"
            >
              {SERVICE_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label[locale]}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="guide-target-route"
              className="block text-xs font-semibold text-gofa-ink"
            >
              {labels.guideTargetRouteLabel} *
            </label>
            <select
              id="guide-target-route"
              value={targetRouteOrDestinationSlug}
              onChange={(e) => setTargetRouteOrDestinationSlug(e.target.value)}
              className="mt-1.5 w-full border border-gofa-hair bg-gofa-paper px-3 py-2.5 text-xs text-gofa-ink focus:border-gofa-emerald"
            >
              <option value="custom-gofa-circuit">
                {labels.guideCustomCircuitOption}
              </option>
              {GOFA_CURATED_ITINERARIES.map((itin) => (
                <option key={itin.slug} value={itin.slug}>
                  {tField(itin.title, locale)} ({itin.durationDays}d)
                </option>
              ))}
              {GOFA_DESTINATIONS.map((dest) => (
                <option key={dest.slug} value={dest.slug}>
                  {tField(dest.title, locale)}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Interpretation Languages */}
        <div>
          <span className="block text-xs font-semibold text-gofa-ink">
            {labels.guideLanguagesLabel} *
          </span>
          <div className="mt-2 flex flex-wrap gap-2">
            {LANGUAGE_OPTIONS.map((lang) => {
              const active = requestedLanguages.includes(lang.code)
              return (
                <button
                  key={lang.code}
                  type="button"
                  aria-pressed={active}
                  onClick={() => toggleLanguage(lang.code)}
                  className={
                    active
                      ? 'bg-gofa-forest px-3.5 py-1.5 text-xs font-semibold text-white'
                      : 'border border-gofa-hair bg-gofa-mist/40 px-3.5 py-1.5 text-xs text-gofa-ink hover:border-gofa-emerald'
                  }
                >
                  {active ? '✓ ' : ''}
                  {lang.label[locale]}
                </button>
              )
            })}
          </div>
        </div>

        {/* Visitor Name, Email, Phone */}
        {!sampleOnly && <>
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label
              htmlFor="guide-visitor-name"
              className="block text-xs font-semibold text-gofa-ink"
            >
              {labels.guideNameLabel} *
            </label>
            <input
              id="guide-visitor-name"
              type="text"
              required
              minLength={2}
              maxLength={120}
              value={visitorName}
              onChange={(e) => setVisitorName(e.target.value)}
              aria-invalid={Boolean(fieldErrors.visitorName)}
              aria-describedby={
                fieldErrors.visitorName ? 'guide-visitor-name-error' : undefined
              }
              className="mt-1 w-full border border-gofa-hair bg-gofa-paper px-3 py-2 text-sm text-gofa-ink focus:border-gofa-emerald"
            />
            {fieldErrors.visitorName && (
              <p id="guide-visitor-name-error" className="mt-1 text-xs text-red-700">
                {fieldErrors.visitorName[0]}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="guide-visitor-email"
              className="block text-xs font-semibold text-gofa-ink"
            >
              {labels.guideEmailLabel} *
            </label>
            <input
              id="guide-visitor-email"
              type="email"
              required
              maxLength={160}
              value={visitorEmail}
              onChange={(e) => setVisitorEmail(e.target.value)}
              aria-invalid={Boolean(fieldErrors.visitorEmail)}
              aria-describedby={
                fieldErrors.visitorEmail ? 'guide-visitor-email-error' : undefined
              }
              className="mt-1 w-full border border-gofa-hair bg-gofa-paper px-3 py-2 text-sm text-gofa-ink focus:border-gofa-emerald"
            />
            {fieldErrors.visitorEmail && (
              <p id="guide-visitor-email-error" className="mt-1 text-xs text-red-700">
                {fieldErrors.visitorEmail[0]}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="guide-visitor-phone"
              className="block text-xs font-semibold text-gofa-ink"
            >
              {labels.guidePhoneLabel}
            </label>
            <input
              id="guide-visitor-phone"
              type="tel"
              maxLength={40}
              value={visitorPhone}
              onChange={(e) => setVisitorPhone(e.target.value)}
              className="mt-1 w-full border border-gofa-hair bg-gofa-paper px-3 py-2 text-sm text-gofa-ink focus:border-gofa-emerald"
            />
          </div>
        </div>
        </>}

        {/* Target Start Date, Duration Days, Party Size */}
        <div className="grid gap-4 sm:grid-cols-3">
          {!sampleOnly && <>
          <div>
            <label
              htmlFor="guide-start-date"
              className="block text-xs font-semibold text-gofa-ink"
            >
              {labels.guideStartDateLabel} *
            </label>
            <input
              id="guide-start-date"
              type="text"
              required
              minLength={3}
              maxLength={80}
              value={targetStartDate}
              onChange={(e) => setTargetStartDate(e.target.value)}
              placeholder={labels.guideStartDatePlaceholder}
              aria-invalid={Boolean(fieldErrors.targetStartDate)}
              aria-describedby={
                fieldErrors.targetStartDate ? 'guide-start-date-error' : undefined
              }
              className="mt-1 w-full border border-gofa-hair bg-gofa-paper px-3 py-2 text-sm text-gofa-ink focus:border-gofa-emerald"
            />
            {fieldErrors.targetStartDate && (
              <p id="guide-start-date-error" className="mt-1 text-xs text-red-700">
                {fieldErrors.targetStartDate[0]}
              </p>
            )}
          </div>
          </>}

          <div>
            <label
              htmlFor="guide-duration-days"
              className="block text-xs font-semibold text-gofa-ink"
            >
              {labels.guideDurationDaysLabel} *
            </label>
            <input
              id="guide-duration-days"
              type="number"
              required
              min={1}
              max={21}
              value={durationDays}
              aria-invalid={Boolean(fieldErrors.durationDays)}
              aria-describedby={
                fieldErrors.durationDays ? 'guide-duration-days-error' : undefined
              }
              onChange={(e) =>
                setDurationDays(
                  Math.max(1, Math.min(21, Number(e.target.value) || 1)),
                )
              }
              className="mt-1 w-full border border-gofa-hair bg-gofa-paper px-3 py-2 font-mono text-sm text-gofa-ink focus:border-gofa-emerald"
            />
            {fieldErrors.durationDays && (
              <p id="guide-duration-days-error" className="mt-1 text-xs text-red-700">
                {fieldErrors.durationDays[0]}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="guide-party-size"
              className="block text-xs font-semibold text-gofa-ink"
            >
              {labels.guidePartySizeLabel} *
            </label>
            <input
              id="guide-party-size"
              type="number"
              required
              min={1}
              max={30}
              value={partySize}
              aria-invalid={Boolean(fieldErrors.partySize)}
              aria-describedby={
                fieldErrors.partySize ? 'guide-party-size-error' : undefined
              }
              onChange={(e) =>
                setPartySize(
                  Math.max(1, Math.min(30, Number(e.target.value) || 1)),
                )
              }
              className="mt-1 w-full border border-gofa-hair bg-gofa-paper px-3 py-2 font-mono text-sm text-gofa-ink focus:border-gofa-emerald"
            />
            {fieldErrors.partySize && (
              <p id="guide-party-size-error" className="mt-1 text-xs text-red-700">
                {fieldErrors.partySize[0]}
              </p>
            )}
          </div>
        </div>

        {/* Special Requirements / Route Notes */}
        {!sampleOnly && <>
        <div>
          <label
            htmlFor="guide-special-requirements"
            className="block text-xs font-semibold text-gofa-ink"
          >
            {labels.guideNotesLabel} *
          </label>
          <textarea
            id="guide-special-requirements"
            rows={3}
            required
            minLength={10}
            maxLength={1500}
            value={specialRequirements}
            onChange={(e) => setSpecialRequirements(e.target.value)}
            placeholder={labels.guideNotesPlaceholder}
            aria-invalid={Boolean(fieldErrors.specialRequirements)}
            aria-describedby={
              fieldErrors.specialRequirements
                ? 'guide-special-requirements-error'
                : undefined
            }
            className="mt-1 w-full border border-gofa-hair bg-gofa-paper px-3 py-2 text-sm text-gofa-ink focus:border-gofa-emerald"
          />
          {fieldErrors.specialRequirements && (
            <p
              id="guide-special-requirements-error"
              className="mt-1 text-xs text-red-700"
            >
              {fieldErrors.specialRequirements[0]}
            </p>
          )}
        </div>
        </>}

        <button
          type="submit"
          disabled={submitting}
          className="w-full bg-gofa-emerald px-5 py-3.5 text-xs font-semibold text-white transition-colors hover:bg-gofa-forest disabled:opacity-50"
        >
          {submitting ? labels.guideSubmittingBtn : labels.guideSubmitBtn}
        </button>
      </form>

      {result && (
        <div
          role="status"
          aria-live="polite"
          className="mt-6 space-y-3 border-t border-gofa-emerald bg-gofa-mist p-5 text-xs"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-semibold text-gofa-forest">
              ✓ {labels.guideSuccessTitle}
            </p>
            <span className="bg-gofa-paper px-3 py-1 font-mono text-xs font-semibold text-gofa-ink">
              {labels.guideReferenceCodeLabel}: {result.referenceCode}
            </span>
          </div>
          <p className="leading-relaxed text-gofa-slate">
            {result.disclaimer[locale]}
          </p>
        </div>
      )}
    </div>
  )
}
