'use client'

import React, { useEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import {
  GOFA_ASSISTANT_STARTER_PROMPTS,
  generateGroundedTravelResponse,
  searchDisclosure,
  searchGofaKnowledge,
  type GroundedAssistantResponse,
  type KnowledgeEntityType,
  type KnowledgeProvenanceType,
} from '@/lib/rag'
import type { AppLocale } from '@/i18n/routing'

export interface AiAssistantLabels {
  modeLabel: string
  tabAssistant: string
  tabSearch: string
  starterPromptsHeading: string
  starterPromptsSub: string
  tripContextHeading: string
  durationDaysLabel: string
  partySizeLabel: string
  comfortTierLabel: string
  tierBudget: string
  tierMidrange: string
  tierPremium: string
  questionLabel: string
  questionPlaceholder: string
  askButton: string
  askingButton: string
  responseHeading: string
  citationsHeading: string
  citationsSub: string
  openSourceLink: string
  budgetCardHeading: string
  perPersonLabel: string
  groupTotalLabel: string
  accommodationLabel: string
  transportLabel: string
  foodLabel: string
  guideLabel: string
  disclosuresHeading: string
  searchInputLabel: string
  searchInputPlaceholder: string
  filterEntityTypeLabel: string
  typeAll: string
  typeDestination: string
  typeItinerary: string
  typeBusiness: string
  typeTrail: string
  typeSeason: string
  typeGateway: string
  typeStory: string
  typeEvent: string
  typePractical: string
  searchResultsCount: string
  noSearchResults: string
  badgeVerified: string
  badgeEstimate: string
  badgeSample: string
}

const modes = ['assistant', 'search'] as const
type Mode = (typeof modes)[number]

const ENTITY_TYPE_ORDER: Array<KnowledgeEntityType | 'all'> = [
  'all',
  'destination',
  'itinerary',
  'business',
  'trail',
  'seasonal_guide',
  'gateway_corridor',
  'story',
  'event',
  'practical_guide',
]

export function GofaAiAssistant({
  locale,
  labels,
  initialQuery = '',
}: {
  locale: AppLocale
  labels: AiAssistantLabels
  initialQuery?: string
}) {
  const [activeTab, setActiveTab] = useState<Mode>('assistant')
  const id = React.useId()

  function revealTab(event: React.FocusEvent<HTMLButtonElement>) {
    const tab = event.currentTarget
    if (!tab.matches(':focus-visible')) return

    // Page Down can keep moving the page after Shift+Tab returns to the
    // tab. Wait for a stable position, but yield to any new visitor input.
    const controller = new AbortController()
    const cancel = () => controller.abort()
    for (const type of ['blur', 'keydown', 'pointerdown', 'touchstart', 'wheel']) {
      document.addEventListener(type, cancel, { capture: true, signal: controller.signal })
    }

    let previous = window.scrollY
    let steady = 0
    function revealWhenStill() {
      if (controller.signal.aborted) return
      if (document.activeElement !== tab) return cancel()
      steady = previous === window.scrollY ? steady + 1 : 0
      previous = window.scrollY
      if (steady < 2) {
        requestAnimationFrame(revealWhenStill)
        return
      }
      cancel()

      const header = document.querySelector('header')
      const top = header && getComputedStyle(header).position === 'sticky'
        ? header.getBoundingClientRect().bottom : 0
      const bounds = tab.getBoundingClientRect()
      if (bounds.top < top + 8 || bounds.bottom > window.innerHeight - 8) {
        const centered = (top + window.innerHeight - bounds.height) / 2
        window.scrollBy({ top: bounds.top - centered, behavior: 'instant' })
      }
    }
    requestAnimationFrame(revealWhenStill)
  }

  function onTabKeyDown(event: React.KeyboardEvent<HTMLButtonElement>, index: number) {
    let next: number
    switch (event.key) {
      case 'ArrowLeft': next = (index + modes.length - 1) % modes.length; break
      case 'ArrowRight': next = (index + 1) % modes.length; break
      case 'Home': next = 0; break
      case 'End': next = modes.length - 1; break
      default: return
    }
    event.preventDefault()
    setActiveTab(modes[next])
    document.getElementById(`${id}-tab-${modes[next]}`)?.focus()
  }

  // AI Assistant state
  const [durationDays, setDurationDays] = useState<number>(4)
  const [partySize, setPartySize] = useState<number>(2)
  const [comfortTier, setComfortTier] = useState<'budget' | 'midrange' | 'premium'>(
    'midrange',
  )
  const [questionInput, setQuestionInput] = useState<string>(
    initialQuery || GOFA_ASSISTANT_STARTER_PROMPTS[0].prompt[locale],
  )
  const [honeypot, setHoneypot] = useState<string>('')
  const [isLoading, setIsLoading] = useState<boolean>(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  const defaultInitialResponse = useMemo(() => {
    return generateGroundedTravelResponse({
      message:
        initialQuery || GOFA_ASSISTANT_STARTER_PROMPTS[0].prompt[locale],
      locale,
      partySize: 2,
      durationDays: 4,
      comfortTier: 'midrange',
    })
  }, [initialQuery, locale])

  const [assistantResponse, setAssistantResponse] =
    useState<GroundedAssistantResponse | null>(defaultInitialResponse)

  const resultPanel = useRef<HTMLDivElement>(null)
  const resultHeading = useRef<HTMLHeadingElement>(null)
  const requestFocus = useRef<Element | null>(null)
  useEffect(() => {
    if (assistantResponse && assistantResponse !== defaultInitialResponse) {
      // Leave the visitor in place if they moved on while waiting for the reply.
      if (activeTab !== 'assistant' || document.activeElement !== requestFocus.current) return
      if (requestFocus.current?.matches('button:focus-visible')) {
        resultHeading.current?.focus({ preventScroll: true })
      }
      resultPanel.current?.scrollIntoView({ block: 'start', behavior: 'instant' })
    }
  }, [activeTab, assistantResponse, defaultInitialResponse])

  // Unified Search state
  const [searchQuery, setSearchQuery] = useState<string>(initialQuery)
  const [selectedEntityType, setSelectedEntityType] = useState<
    KnowledgeEntityType | 'all'
  >('all')

  const liveSearchResults = useMemo(() => {
    if (activeTab !== 'search') return []
    return searchGofaKnowledge({
      query: searchQuery,
      locale,
      entityType: selectedEntityType,
      limit: 18,
    })
  }, [activeTab, searchQuery, locale, selectedEntityType])

  const getEntityTypeLabel = (type: KnowledgeEntityType | 'all'): string => {
    switch (type) {
      case 'all':
        return labels.typeAll
      case 'destination':
        return labels.typeDestination
      case 'itinerary':
        return labels.typeItinerary
      case 'business':
        return labels.typeBusiness
      case 'trail':
        return labels.typeTrail
      case 'seasonal_guide':
        return labels.typeSeason
      case 'gateway_corridor':
        return labels.typeGateway
      case 'story':
        return labels.typeStory
      case 'event':
        return labels.typeEvent
      case 'practical_guide':
        return labels.typePractical
      default:
        return type
    }
  }

  const getProvenanceBadgeStyle = (recordType: KnowledgeProvenanceType) => {
    if (recordType === 'sample_test_record') {
      return {
        text: labels.badgeSample,
        className: 'bg-amber-900/15 text-amber-950 border border-amber-800/30',
      }
    }
    if (recordType === 'planning_estimate') {
      return {
        text: labels.badgeEstimate,
        className: 'bg-gofa-ochre/15 text-gofa-terracotta border border-gofa-ochre/30',
      }
    }
    return {
      text: labels.badgeVerified,
      className: 'bg-emerald-900/15 text-emerald-900 border border-emerald-800/30',
    }
  }

  const runAssistantQuery = async (customMessage?: string) => {
    const targetMessage = (customMessage ?? questionInput).trim()
    if (isLoading || targetMessage.length < 2) return

    // Native disabled would blur the invoking button before the answer arrives.
    requestFocus.current = document.activeElement

    setAssistantResponse(null)
    setIsLoading(true)
    setErrorMsg(null)

    const unavailable = locale === 'am'
      ? 'አሁን ምላሽ ማግኘት አልተቻለም። እባክዎ ቆይተው ይሞክሩ።'
      : 'The assistant could not answer right now. Please try again later.'
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: targetMessage,
          locale,
          partySize,
          durationDays,
          comfortTier,
          honeypot,
        }),
      })

      const data = await res.json()
      if (!res.ok) {
        setErrorMsg(data.guardrailTriggered ? data.error : unavailable)
      } else {
        setAssistantResponse(data as GroundedAssistantResponse)
      }
    } catch {
      setErrorMsg(unavailable)
    } finally {
      setIsLoading(false)
    }
  }

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    await runAssistantQuery()
  }

  const handleSelectStarterPrompt = async (promptText: string) => {
    if (isLoading) return
    setQuestionInput(promptText)
    await runAssistantQuery(promptText)
  }

  return (
    <div className="space-y-10 [overflow-wrap:anywhere]">
      {/* Mode Switcher Tabs */}
      <div
        role="tablist"
        aria-label={labels.modeLabel}
        className="flex flex-wrap gap-3 border-b border-gofa-hair pb-4"
      >
        {modes.map((mode, index) => (
          <button
            key={mode}
            id={`${id}-tab-${mode}`}
            type="button"
            role="tab"
            aria-selected={activeTab === mode}
            aria-controls={`${id}-panel-${mode}`}
            tabIndex={activeTab === mode ? 0 : -1}
            onFocus={revealTab}
            onKeyDown={event => onTabKeyDown(event, index)}
            onClick={() => setActiveTab(mode)}
            className={`min-w-0 flex-[1_1_8rem] scroll-mt-36 scroll-mb-12 border sm:flex-none px-2 py-2.5 text-sm font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gofa-emerald sm:px-5 ${
              activeTab === mode
                ? 'border-gofa-forest bg-gofa-forest text-white'
                : 'border-gofa-hair bg-gofa-paper text-gofa-ink hover:border-gofa-emerald'
            }`}
          >
            {mode === 'assistant' ? labels.tabAssistant : labels.tabSearch}
          </button>
        ))}
      </div>

      <div
        id={`${id}-panel-assistant`}
        role="tabpanel"
        aria-labelledby={`${id}-tab-assistant`}
        hidden={activeTab !== 'assistant'}
        tabIndex={0}
        className="scroll-mt-36 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gofa-emerald"
      >
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Left Column: Starter Prompts, Trip Context & Question Form */}
          <div className="space-y-8 lg:col-span-5">
            {/* Starter Prompts */}
            <div className="border border-gofa-hair bg-gofa-paper p-[min(1.5rem,5vw)]">
              <h2 className="font-display text-xl font-normal text-gofa-ink">
                {labels.starterPromptsHeading}
              </h2>
              <p className="mt-1 text-xs text-gofa-slate">
                {labels.starterPromptsSub}
              </p>
              <div className="mt-4 space-y-2.5">
                {GOFA_ASSISTANT_STARTER_PROMPTS.map((item) => (
                  <button
                    key={item.id}
                    aria-disabled={isLoading}
                    type="button"
                    onClick={() => handleSelectStarterPrompt(item.prompt[locale])}
                    className="block w-full border border-gofa-hair bg-gofa-mist/50 px-3.5 py-2.5 text-left text-xs leading-relaxed text-gofa-ink transition-colors hover:border-gofa-emerald hover:bg-gofa-mist aria-disabled:opacity-60"
                  >
                    {item.prompt[locale]}
                  </button>
                ))}
              </div>
            </div>

            {/* Trip Context & Chat Input Form */}
            <form
              onSubmit={handleFormSubmit}
              className="space-y-5 border border-gofa-hair bg-gofa-mist/60 p-[min(1.5rem,5vw)]"
            >
              <h3 className="text-xs font-semibold uppercase tracking-wider text-gofa-forest">
                {labels.tripContextHeading}
              </h3>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 text-xs">
                <label className="flex flex-col gap-1 font-medium text-gofa-ink">
                  <span>{labels.durationDaysLabel}</span>
                  <select
                    value={durationDays}
                    onChange={(e) => setDurationDays(Number(e.target.value))}
                    className="border border-gofa-hair bg-gofa-paper px-2.5 py-2 font-mono text-xs"
                  >
                    <option value={2}>2</option>
                    <option value={4}>4</option>
                    <option value={7}>7</option>
                  </select>
                </label>

                <label className="flex flex-col gap-1 font-medium text-gofa-ink">
                  <span>{labels.partySizeLabel}</span>
                  <input
                    type="number"
                    min={1}
                    max={16}
                    value={partySize}
                    onChange={(e) =>
                      setPartySize(Math.max(1, Math.min(16, Number(e.target.value) || 1)))
                    }
                    className="border border-gofa-hair bg-gofa-paper px-2.5 py-2 font-mono text-xs"
                  />
                </label>

                <label className="flex flex-col gap-1 font-medium text-gofa-ink">
                  <span>{labels.comfortTierLabel}</span>
                  <select
                    value={comfortTier}
                    onChange={(e) =>
                      setComfortTier(
                        e.target.value as 'budget' | 'midrange' | 'premium',
                      )
                    }
                    className="border border-gofa-hair bg-gofa-paper px-2.5 py-2 text-xs"
                  >
                    <option value="budget">{labels.tierBudget}</option>
                    <option value="midrange">{labels.tierMidrange}</option>
                    <option value="premium">{labels.tierPremium}</option>
                  </select>
                </label>
              </div>

              {/* Honeypot anti-bot field */}
              <div className="hidden" aria-hidden="true">
                <label>
                  Do not fill this field
                  <input
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={honeypot}
                    onChange={(e) => setHoneypot(e.target.value)}
                  />
                </label>
              </div>

              <div>
                <label
                  htmlFor="gofa-assistant-question"
                  className="block text-xs font-semibold text-gofa-ink"
                >
                  {labels.questionLabel}
                </label>
                <textarea
                  id="gofa-assistant-question"
                  rows={3}
                  minLength={2}
                  maxLength={600}
                  required
                  value={questionInput}
                  onChange={(e) => setQuestionInput(e.target.value)}
                  placeholder={labels.questionPlaceholder}
                  className="mt-2 w-full border border-gofa-hair bg-gofa-paper p-3 text-sm text-gofa-ink focus:border-gofa-emerald focus:outline-none"
                />
              </div>

              {errorMsg && (
                <div
                  role="alert"
                  className="border border-red-800/40 bg-red-950/10 p-3 text-xs text-red-900"
                >
                  {errorMsg}
                </div>
              )}

              <button
                type="submit"
                disabled={questionInput.trim().length < 2}
                aria-disabled={isLoading}
                className="w-full bg-gofa-emerald py-3 text-xs font-semibold text-white transition-colors hover:bg-gofa-forest disabled:opacity-60 aria-disabled:opacity-60"
              >
                {isLoading ? labels.askingButton : labels.askButton}
              </button>
            </form>
          </div>

          {/* Right Column: Grounded Answer, Budget Breakdown, Citations & Disclosures */}
          <div
            ref={resultPanel}
            aria-live="polite"
            className="scroll-mt-36 min-w-0 space-y-8 [overflow-wrap:anywhere] lg:col-span-7"
            aria-busy={isLoading}
          >
            {assistantResponse && (
              <>
                <section className="border border-gofa-hair bg-gofa-paper p-[min(1.5rem,5vw)] sm:p-8">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gofa-hair pb-4">
                    <h2
                      ref={resultHeading}
                      tabIndex={-1}
                      className="font-display text-2xl font-normal text-gofa-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gofa-emerald"
                    >
                      {labels.responseHeading}
                    </h2>
                  </div>

                  <p className="mt-3 text-xs font-semibold text-gofa-terracotta">
                    “{assistantResponse.query}”
                  </p>

                  <div data-testid="assistant-answer" className="mt-4 whitespace-pre-line text-sm leading-relaxed text-gofa-ink">
                    {assistantResponse.answer}
                  </div>

                  {/* Optional Dynamic Trip Budget Breakdown */}
                  {assistantResponse.budgetEstimate && (
                    <div className="mt-8 border border-gofa-hair bg-gofa-mist/50 p-[min(1.25rem,4vw)]">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="font-display text-lg font-normal text-gofa-forest">
                          {labels.budgetCardHeading} (
                          {assistantResponse.budgetEstimate.inputs.durationDays}{' '}
                          {labels.durationDaysLabel} ·{' '}
                          {assistantResponse.budgetEstimate.inputs.partySize}{' '}
                          {labels.partySizeLabel})
                        </h3>
                        <span className="bg-amber-900/15 px-2 py-0.5 text-xs font-semibold text-amber-950">
                          {labels.badgeEstimate}
                        </span>
                      </div>

                      <div className="mt-4 grid grid-cols-1 gap-4 border-b border-gofa-hair pb-4 sm:grid-cols-2">
                        <div className="border border-gofa-hair bg-gofa-paper p-[min(0.875rem,3vw)]">
                          <span className="text-xs text-gofa-slate">
                            {labels.perPersonLabel}
                          </span>
                          <p className="mt-1 font-mono text-lg font-semibold text-gofa-forest">
                            ETB{' '}
                            {assistantResponse.budgetEstimate.perPersonEtb.toLocaleString()}
                          </p>
                          <p className="font-mono text-xs text-gofa-slate">
                            ≈ USD ${assistantResponse.budgetEstimate.perPersonUsd}
                          </p>
                        </div>
                        <div className="border border-gofa-hair bg-gofa-paper p-[min(0.875rem,3vw)]">
                          <span className="text-xs text-gofa-slate">
                            {labels.groupTotalLabel}
                          </span>
                          <p className="mt-1 font-mono text-lg font-semibold text-gofa-ink">
                            ETB{' '}
                            {assistantResponse.budgetEstimate.totalGroupEtb.toLocaleString()}
                          </p>
                          <p className="font-mono text-xs text-gofa-slate">
                            ≈ USD ${assistantResponse.budgetEstimate.totalGroupUsd}
                          </p>
                        </div>
                      </div>

                      <dl className="mt-4 grid grid-cols-[repeat(auto-fit,minmax(min(100%,6rem),1fr))] gap-3 text-xs">
                        <div>
                          <dt className="text-gofa-slate">{labels.accommodationLabel}</dt>
                          <dd className="mt-0.5 font-mono font-semibold text-gofa-ink">
                            ETB{' '}
                            {assistantResponse.budgetEstimate.categoriesEtb.accommodationEtb.toLocaleString()}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-gofa-slate">{labels.transportLabel}</dt>
                          <dd className="mt-0.5 font-mono font-semibold text-gofa-ink">
                            ETB{' '}
                            {assistantResponse.budgetEstimate.categoriesEtb.transportationEtb.toLocaleString()}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-gofa-slate">{labels.foodLabel}</dt>
                          <dd className="mt-0.5 font-mono font-semibold text-gofa-ink">
                            ETB{' '}
                            {assistantResponse.budgetEstimate.categoriesEtb.foodAndCoffeeEtb.toLocaleString()}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-gofa-slate">{labels.guideLabel}</dt>
                          <dd className="mt-0.5 font-mono font-semibold text-gofa-ink">
                            ETB{' '}
                            {assistantResponse.budgetEstimate.categoriesEtb.guideAndActivitiesEtb.toLocaleString()}
                          </dd>
                        </div>
                      </dl>
                    </div>
                  )}
                </section>

                {assistantResponse.citations.length > 0 && (
                  <section className="border border-gofa-hair bg-gofa-paper p-[min(1.5rem,5vw)]">
                    <h3 className="font-display text-xl font-normal text-gofa-ink">
                      {labels.citationsHeading} ({assistantResponse.citations.length})
                    </h3>
                    <p className="mt-1 text-xs text-gofa-slate">
                      {labels.citationsSub}
                    </p>

                    <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                      {assistantResponse.citations.map((cit) => {
                        const badge = getProvenanceBadgeStyle(cit.recordType)
                        return (
                          <article
                            key={cit.id}
                            className="flex flex-col justify-between border border-gofa-hair bg-gofa-mist/40 p-4"
                          >
                            <div>
                              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                                <span className="font-mono uppercase text-gofa-terracotta">
                                  {getEntityTypeLabel(cit.entityType)}
                                </span>
                                <span className={`px-2 py-0.5 font-medium ${badge.className}`}>
                                  {badge.text}
                                </span>
                              </div>
                              <h4 className="mt-2 text-sm font-semibold text-gofa-ink">
                                {cit.title}
                              </h4>
                            </div>

                            <div className="mt-3 border-t border-gofa-hair/60 pt-2.5 text-xs">
                              <Link
                                href={cit.canonicalPath}
                                aria-label={labels.openSourceLink + ' – ' + cit.title}
                                className="font-semibold text-gofa-forest hover:underline"
                              >
                                {labels.openSourceLink} →
                              </Link>
                            </div>
                          </article>
                        )
                      })}
                    </div>
                  </section>

                )}
                <section className="border border-gofa-hair bg-gofa-mist/70 p-5 text-xs text-gofa-slate">
                  <h4 className="font-semibold uppercase tracking-wider text-gofa-forest">
                    {labels.disclosuresHeading}
                  </h4>
                  <ul className="mt-2 space-y-1.5 leading-relaxed">
                    <li>• {assistantResponse.disclosures.antiFabricationPolicy}</li>
                    {assistantResponse.disclosures.fxDisclosureNotice && (
                      <li>• {assistantResponse.disclosures.fxDisclosureNotice}</li>
                    )}
                    {assistantResponse.disclosures.sampleRecordsNotice && (
                      <li>• {assistantResponse.disclosures.sampleRecordsNotice}</li>
                    )}
                  </ul>
                </section>
              </>
            )}
          </div>
        </div>
      </div>

      <div
        id={`${id}-panel-search`}
        role="tabpanel"
        aria-labelledby={`${id}-tab-search`}
        hidden={activeTab !== 'search'}
      >
        <div className="space-y-8">
          <div className="border border-gofa-hair bg-gofa-mist/60 p-[min(1.5rem,5vw)]">
            <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
              <div className="md:col-span-7">
                <label
                  htmlFor="gofa-unified-search-input"
                  className="block text-xs font-semibold uppercase tracking-wider text-gofa-forest"
                >
                  {labels.searchInputLabel}
                </label>
                <input
                  id="gofa-unified-search-input"
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={labels.searchInputPlaceholder}
                  className="mt-2 min-w-0 w-full scroll-mt-36 border border-gofa-hair bg-gofa-paper px-4 py-3 text-sm text-gofa-ink focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-gofa-emerald"
                />
              </div>

              <div className="md:col-span-5">
                <span className="block text-xs font-semibold uppercase tracking-wider text-gofa-forest">
                  {labels.filterEntityTypeLabel}
                </span>
                <div role="group" aria-label={labels.filterEntityTypeLabel} className="mt-2 flex flex-wrap gap-1.5">
                  {ENTITY_TYPE_ORDER.map((type) => (
                    <button
                      key={type}
                      type="button"
                      aria-pressed={selectedEntityType === type}
                      onClick={() => setSelectedEntityType(type)}
                      className={
                        selectedEntityType === type
                          ? 'max-w-full bg-gofa-forest px-2.5 py-1.5 text-xs font-semibold text-white'
                          : 'max-w-full border border-gofa-hair bg-gofa-paper px-2.5 py-1.5 text-xs text-gofa-ink hover:border-gofa-emerald'
                      }
                    >
                      {getEntityTypeLabel(type)}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div role="status" className="flex items-center justify-between text-xs text-gofa-slate">
            <span>
              {labels.searchResultsCount}:{' '}
              <strong className="font-mono text-gofa-ink">
                {liveSearchResults.length}
              </strong>
            </span>
          </div>

          {liveSearchResults.length === 0 ? (
            <div className="border border-gofa-hair bg-gofa-paper p-[min(2.5rem,6vw)] text-center text-sm text-gofa-slate">
              {labels.noSearchResults}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {liveSearchResults.map(({ chunk }) => {
                const badge = getProvenanceBadgeStyle(chunk.recordType)
                const disclosure = searchDisclosure(chunk)
                return (
                  <article
                    key={chunk.id}
                    className="flex flex-col justify-between border border-gofa-hair bg-gofa-paper p-[min(1.5rem,5vw)] transition-colors hover:border-gofa-emerald"
                  >
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="font-mono font-semibold uppercase text-gofa-terracotta">
                          {getEntityTypeLabel(chunk.entityType)}
                        </span>
                        <span className={`px-2 py-0.5 text-[11px] font-medium ${badge.className}`}>
                          {badge.text}
                        </span>
                      </div>

                      <h3 className="mt-3 font-display text-xl font-normal text-gofa-ink">
                        {chunk.title}
                      </h3>

                      <p className="mt-2 text-xs leading-relaxed text-gofa-slate">
                        {chunk.summary}
                      </p>
                      {disclosure && (
                        <p className="mt-2 text-xs font-medium leading-relaxed text-gofa-ink">
                          {disclosure}
                        </p>
                      )}
                    </div>

                    <div className="mt-5 flex items-center justify-between border-t border-gofa-hair pt-3 text-xs">
                      <Link
                        href={chunk.canonicalPath}
                        aria-label={labels.openSourceLink + ' – ' + chunk.title}
                        className="font-semibold text-gofa-forest hover:underline"
                      >
                        {labels.openSourceLink} →
                      </Link>
                    </div>
                  </article>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
