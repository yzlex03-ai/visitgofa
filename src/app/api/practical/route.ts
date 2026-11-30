import { NextRequest, NextResponse } from 'next/server'
import {
  GOFA_PACKING_CHECKLIST,
  GOFA_PRACTICAL_FAQS,
  GOFA_PRACTICAL_GUIDES,
  type PackingClimateZone,
  type PracticalGuideTopic,
} from '@/data/gofa-practical'
import type { AppLocale } from '@/i18n/routing'

const VALID_TOPICS = new Set<PracticalGuideTopic | 'all'>([
  'all',
  'transport_and_roads',
  'altitude_and_health',
  'cultural_etiquette',
  'money_and_connectivity',
  'packing_and_gear',
  'bureau_and_safety',
])

const VALID_ZONES = new Set<PackingClimateZone | 'all'>([
  'all',
  'highland_cloud_forest',
  'maze_savanna',
  'all_zones',
])

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)

  const rawLocale = searchParams.get('locale') ?? 'en'
  const locale: AppLocale = rawLocale === 'am' ? 'am' : 'en'

  const rawTopic = (searchParams.get('topic') ?? 'all') as
    | PracticalGuideTopic
    | 'all'
  const topic: PracticalGuideTopic | 'all' = VALID_TOPICS.has(rawTopic)
    ? rawTopic
    : 'all'

  const rawZone = (searchParams.get('zone') ?? 'all') as
    | PackingClimateZone
    | 'all'
  const zone: PackingClimateZone | 'all' = VALID_ZONES.has(rawZone)
    ? rawZone
    : 'all'

  const filteredGuides = GOFA_PRACTICAL_GUIDES.filter(
    (g) => topic === 'all' || g.topic === topic,
  )

  const filteredPacking = GOFA_PACKING_CHECKLIST.filter(
    (item) => zone === 'all' || item.zone === zone || item.zone === 'all_zones',
  )

  const filteredFaqs = GOFA_PRACTICAL_FAQS.filter(
    (faq) => topic === 'all' || faq.topic === topic,
  )

  return NextResponse.json({
    locale,
    filters: {
      topic,
      zone,
    },
    counts: {
      guides: filteredGuides.length,
      packingItems: filteredPacking.length,
      faqs: filteredFaqs.length,
    },
    dataIntegrityPolicy: {
      fabricatesUnverifiedEmergencyPhones: false,
      bureauVerificationDeskLocation: 'Sawla Administrative Capital, Gofa Zone',
    },
    guides: filteredGuides,
    packingChecklist: filteredPacking,
    faqs: filteredFaqs,
  })
}
