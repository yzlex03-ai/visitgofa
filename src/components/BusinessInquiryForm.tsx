'use client'

import { revealKeyboardFocus } from '@/lib/keyboard-focus'
import { useInvalidFieldFocus } from '@/lib/invalid-field-focus'
import React, { useRef, useState } from 'react'
import type { InquiryChannel } from '@/lib/business-inquiries'
import type { AppLocale } from '@/i18n/routing'

export interface BusinessInquiryFormLabels {
  formHeading: string
  formSubheading: string
  yourNameLabel: string
  yourNamePlaceholder: string
  yourEmailLabel: string
  yourEmailPlaceholder: string
  yourPhoneLabel: string
  yourPhonePlaceholder: string
  travelDateLabel: string
  travelDatePlaceholder: string
  partySizeLabel: string
  preferredChannelLabel: string
  channelStructured: string
  channelWhatsapp: string
  channelTelegram: string
  channelEmail: string
  channelWebsite: string
  messageLabel: string
  messagePlaceholder: string
  submitButton: string
  submittingButton: string
  successTitle: string
  referenceCodeLabel: string
  openWhatsapp: string
  openTelegram: string
  openEmail: string
  openWebsite: string
  directChannelsDisabledNote: string
  errorGeneric: string
  fieldErrorCheck: string
}

interface InquiryApiSuccess {
  ok: true
  referenceCode: string
  storedInCms: boolean
  business: {
    slug: string
    isVerifiedBusiness: boolean
  }
  handoff: {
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
}

export function BusinessInquiryForm({
  sampleOnly = false,
  businessSlug,
  locale,
  isVerifiedBusiness,
  labels,
}: {
  sampleOnly?: boolean
  businessSlug: string
  locale: AppLocale
  isVerifiedBusiness: boolean
  labels: BusinessInquiryFormLabels
}) {
  const [visitorName, setVisitorName] = useState('')
  const [visitorEmail, setVisitorEmail] = useState('')
  const [visitorPhone, setVisitorPhone] = useState('')
  const [travelDateWindow, setTravelDateWindow] = useState('')
  const [partySize, setPartySize] = useState<number>(2)
  const [preferredChannel, setPreferredChannel] =
    useState<InquiryChannel>('structured_form')
  const [message, setMessage] = useState('')
  const [honeypotWebsite, setHoneypotWebsite] = useState('')

  const [submitting, setSubmitting] = useState(false)
  const [errorBanner, setErrorBanner] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({})
  const [result, setResult] = useState<InquiryApiSuccess | null>(null)
  const formRef = useRef<HTMLFormElement>(null)
  const requestInvalidFieldFocus = useInvalidFieldFocus(formRef, fieldErrors)

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setSubmitting(true)
    setResult(null)
    setErrorBanner(null)
    setFieldErrors({})

    try {
      const response = await fetch('/api/businesses/inquire', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(sampleOnly ? {
          demo: true, preferredLocale: locale, partySize, honeypotWebsite,
          businessSlug,
        } : {
          businessSlug,
          visitorName,
          visitorEmail,
          visitorPhone,
          travelDateWindow,
          partySize,
          preferredChannel,
          preferredLocale: locale,
          message,
          honeypotWebsite,
        }),
      })

      const payload = await response.json()

      if (!response.ok || !payload.ok) {
        const localizedMsg =
          payload?.error?.[locale] ||
          payload?.error?.en ||
          labels.errorGeneric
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

      setResult(payload as InquiryApiSuccess)
    } catch {
      setErrorBanner(labels.errorGeneric)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="border border-gofa-hair bg-gofa-paper p-3 sm:p-6">
      <h2 className="font-display text-2xl font-normal text-gofa-ink">
        {labels.formHeading}
      </h2>
      <p className="mt-1.5 text-xs leading-relaxed text-gofa-slate">
        {labels.formSubheading}
      </p>

      {!sampleOnly && !isVerifiedBusiness && (
        <div
          role="note"
          className="mt-4 border border-amber-700/40 bg-amber-50/70 p-3.5 text-xs leading-relaxed text-amber-950"
        >
          {labels.directChannelsDisabledNote}
        </div>
      )}

      {errorBanner && (
        <div
          role="alert"
          aria-live="assertive"
          className="mt-4 border border-red-700/50 bg-red-50 p-3.5 text-xs font-medium text-red-900"
        >
          {errorBanner}
        </div>
      )}

      <form
        ref={formRef}
        onSubmit={handleSubmit}
        onFocus={revealKeyboardFocus}
        className="demo-form mt-6 space-y-4 text-sm"
        noValidate
      >
        {/* Honeypot anti-bot field (hidden from sighted and screen-reader users) */}
        <div className="hidden" aria-hidden="true">
          <label htmlFor="inquiry-hp-website">Website</label>
          <input
            id="inquiry-hp-website"
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={honeypotWebsite}
            onChange={(e) => setHoneypotWebsite(e.target.value)}
          />
        </div>

        {!sampleOnly && <>
        <div>
          <label
            htmlFor="inquiry-visitor-name"
            className="block text-xs font-semibold text-gofa-ink"
          >
            {labels.yourNameLabel} *
          </label>
          <input
            id="inquiry-visitor-name"
            type="text"
            required
            minLength={2}
            maxLength={120}
            value={visitorName}
            onChange={(e) => setVisitorName(e.target.value)}
            placeholder={labels.yourNamePlaceholder}
            aria-invalid={Boolean(fieldErrors.visitorName)}
            aria-describedby={
              fieldErrors.visitorName ? 'inquiry-visitor-name-error' : undefined
            }
            className="mt-1 w-full border border-gofa-hair bg-gofa-paper px-3 py-2 text-sm text-gofa-ink focus:border-gofa-emerald"
          />
          {fieldErrors.visitorName && (
            <p id="inquiry-visitor-name-error" className="mt-1 text-xs text-red-700">
              {fieldErrors.visitorName[0]}
            </p>
          )}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="inquiry-visitor-email"
              className="block text-xs font-semibold text-gofa-ink"
            >
              {labels.yourEmailLabel} *
            </label>
            <input
              id="inquiry-visitor-email"
              type="email"
              required
              maxLength={160}
              value={visitorEmail}
              onChange={(e) => setVisitorEmail(e.target.value)}
              placeholder={labels.yourEmailPlaceholder}
              aria-invalid={Boolean(fieldErrors.visitorEmail)}
              aria-describedby={
                fieldErrors.visitorEmail ? 'inquiry-visitor-email-error' : undefined
              }
              className="mt-1 w-full border border-gofa-hair bg-gofa-paper px-3 py-2 text-sm text-gofa-ink focus:border-gofa-emerald"
            />
            {fieldErrors.visitorEmail && (
              <p id="inquiry-visitor-email-error" className="mt-1 text-xs text-red-700">
                {fieldErrors.visitorEmail[0]}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="inquiry-visitor-phone"
              className="block text-xs font-semibold text-gofa-ink"
            >
              {labels.yourPhoneLabel}
            </label>
            <input
              id="inquiry-visitor-phone"
              type="tel"
              maxLength={40}
              value={visitorPhone}
              onChange={(e) => setVisitorPhone(e.target.value)}
              placeholder={labels.yourPhonePlaceholder}
              className="mt-1 w-full border border-gofa-hair bg-gofa-paper px-3 py-2 text-sm text-gofa-ink focus:border-gofa-emerald"
            />
          </div>
        </div>
        </>}

        <div className="grid gap-4 sm:grid-cols-2">
          {!sampleOnly && <>
          <div>
            <label
              htmlFor="inquiry-travel-date"
              className="block text-xs font-semibold text-gofa-ink"
            >
              {labels.travelDateLabel} *
            </label>
            <input
              id="inquiry-travel-date"
              type="text"
              required
              minLength={3}
              maxLength={80}
              value={travelDateWindow}
              onChange={(e) => setTravelDateWindow(e.target.value)}
              placeholder={labels.travelDatePlaceholder}
              aria-invalid={Boolean(fieldErrors.travelDateWindow)}
              aria-describedby={
                fieldErrors.travelDateWindow ? 'inquiry-travel-date-error' : undefined
              }
              className="mt-1 w-full border border-gofa-hair bg-gofa-paper px-3 py-2 text-sm text-gofa-ink focus:border-gofa-emerald"
            />
            {fieldErrors.travelDateWindow && (
              <p id="inquiry-travel-date-error" className="mt-1 text-xs text-red-700">
                {fieldErrors.travelDateWindow[0]}
              </p>
            )}
          </div>
          </>}

          <div>
            <label
              htmlFor="inquiry-party-size"
              className="block text-xs font-semibold text-gofa-ink"
            >
              {labels.partySizeLabel} *
            </label>
            <input
              id="inquiry-party-size"
              type="number"
              required
              min={1}
              max={50}
              value={partySize}
              onChange={(e) => setPartySize(Number(e.target.value))}
              aria-invalid={Boolean(fieldErrors.partySize)}
              aria-describedby={
                fieldErrors.partySize ? 'inquiry-party-size-error' : undefined
              }
              className="mt-1 w-full border border-gofa-hair bg-gofa-paper px-3 py-2 font-mono text-sm text-gofa-ink focus:border-gofa-emerald"
            />
            {fieldErrors.partySize && (
              <p id="inquiry-party-size-error" className="mt-1 text-xs text-red-700">
                {fieldErrors.partySize[0]}
              </p>
            )}
          </div>
        </div>

        {!sampleOnly && <>
        <div>
          <label
            htmlFor="inquiry-preferred-channel"
            className="block text-xs font-semibold text-gofa-ink"
          >
            {labels.preferredChannelLabel}
          </label>
          <select
            id="inquiry-preferred-channel"
            value={preferredChannel}
            onChange={(e) =>
              setPreferredChannel(e.target.value as InquiryChannel)
            }
            className="mt-1 w-full border border-gofa-hair bg-gofa-paper px-3 py-2 text-xs text-gofa-ink focus:border-gofa-emerald"
          >
            <option value="structured_form">{labels.channelStructured}</option>
            <option value="whatsapp">{labels.channelWhatsapp}</option>
            <option value="telegram">{labels.channelTelegram}</option>
            <option value="email">{labels.channelEmail}</option>
            <option value="website">{labels.channelWebsite}</option>
          </select>
        </div>

        <div>
          <label
            htmlFor="inquiry-message"
            className="block text-xs font-semibold text-gofa-ink"
          >
            {labels.messageLabel} *
          </label>
          <textarea
            id="inquiry-message"
            rows={4}
            required
            minLength={10}
            maxLength={1500}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder={labels.messagePlaceholder}
            aria-invalid={Boolean(fieldErrors.message)}
            aria-describedby={
              fieldErrors.message ? 'inquiry-message-error' : undefined
            }
            className="mt-1 w-full border border-gofa-hair bg-gofa-paper px-3 py-2 text-sm text-gofa-ink focus:border-gofa-emerald"
          />
          {fieldErrors.message && (
            <p id="inquiry-message-error" className="mt-1 text-xs text-red-700">
              {fieldErrors.message[0]}
            </p>
          )}
        </div>
        </>}

        <button
          type="submit"
          disabled={submitting}
          className="w-full bg-gofa-emerald px-4 py-3 text-xs font-semibold text-white transition-colors hover:bg-gofa-forest disabled:opacity-50"
        >
          {submitting ? labels.submittingButton : labels.submitButton}
        </button>
      </form>

      {result && (
        <div
          role="status"
          aria-live="polite"
          className="mt-6 space-y-3 border-t border-gofa-emerald bg-gofa-mist p-4 text-xs"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-semibold text-gofa-forest">
              ✓ {labels.successTitle}
            </p>
            <span className="bg-gofa-paper px-2.5 py-1 font-mono text-xs font-semibold text-gofa-ink">
              {labels.referenceCodeLabel}: {result.referenceCode}
            </span>
          </div>

          <p className="leading-relaxed text-gofa-slate">
            {result.handoff.disclaimer[locale]}
          </p>

          {(result.handoff.whatsappUrl ||
            result.handoff.telegramUrl ||
            result.handoff.mailtoUrl ||
            result.handoff.websiteUrl) && (
            <div className="flex flex-wrap gap-2.5 pt-2">
              {result.handoff.whatsappUrl && (
                <a
                  href={result.handoff.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-gofa-forest px-3.5 py-2 font-semibold text-white hover:bg-gofa-emerald"
                >
                  {labels.openWhatsapp} →
                </a>
              )}
              {result.handoff.telegramUrl && (
                <a
                  href={result.handoff.telegramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="border border-gofa-forest bg-gofa-paper px-3.5 py-2 font-semibold text-gofa-forest hover:bg-gofa-forest hover:text-white"
                >
                  {labels.openTelegram} →
                </a>
              )}
              {result.handoff.mailtoUrl && (
                <a
                  href={result.handoff.mailtoUrl}
                  className="border border-gofa-hair bg-gofa-paper px-3.5 py-2 font-semibold text-gofa-ink hover:border-gofa-forest"
                >
                  {labels.openEmail} →
                </a>
              )}
              {result.handoff.websiteUrl && (
                <a
                  href={result.handoff.websiteUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="border border-gofa-hair bg-gofa-paper px-3.5 py-2 font-semibold text-gofa-ink hover:border-gofa-forest"
                >
                  {labels.openWebsite} →
                </a>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
