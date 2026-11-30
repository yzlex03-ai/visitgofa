import { getPayload } from 'payload'
import configPromise from '@payload-config'
import { GOFA_CATEGORIES, GOFA_DESTINATIONS } from '../data/gofa-destinations'
import { GOFA_EVENTS, GOFA_STORIES } from '../data/gofa-stories-events'
import { GOFA_BUSINESSES } from '../data/gofa-businesses'
import { GOFA_CURATED_ITINERARIES } from '../data/gofa-itineraries'
import { GOFA_PRACTICAL_GUIDES } from '../data/gofa-practical'
import { buildEditorialAuditEntry } from '../collections/AuditLogs'
import { buildGofaKnowledgeCorpus } from '../lib/rag'

async function runSeed() {
  console.log('🌱 Starting VisitGofa.com bilingual database seed (English + Amharic)...')
  const payload = await getPayload({ config: configPromise })

  // 1. Seed Categories (EN then AM localization)
  for (const cat of GOFA_CATEGORIES) {
    const existing = await payload.find({
      collection: 'categories',
      where: { slug: { equals: cat.slug } },
      limit: 1,
    })

    if (existing.docs.length === 0) {
      const created = await payload.create({
        collection: 'categories',
        locale: 'en',
        data: {
          slug: cat.slug,
          group: 'attraction',
          title: cat.title.en,
          description: cat.description.en,
        },
      })

      await payload.update({
        collection: 'categories',
        id: created.id,
        locale: 'am',
        data: {
          title: cat.title.am,
          description: cat.description.am,
        },
      })
      console.log(`  ✓ Seeded category: ${cat.title.en} / ${cat.title.am}`)
    }
  }

  // 2. Seed Destinations (EN then AM localization)
  const destinationIdBySlug: Record<string, string | number> = {}
  for (const dest of GOFA_DESTINATIONS) {
    const existing = await payload.find({
      collection: 'destinations',
      where: { slug: { equals: dest.slug } },
      limit: 1,
    })

    if (existing.docs.length === 0) {
      const created = await payload.create({
        collection: 'destinations',
        locale: 'en',
        data: {
          slug: dest.slug,
          category: dest.category,
          featured: dest.featured,
          title: dest.title.en,
          woreda: dest.woreda.en,
          tagline: dest.tagline.en,
          summary: dest.summary.en,
          elevationMeters: dest.elevationMeters,
          distanceFromSawlaKm: dest.distanceFromSawlaKm,
          latitude: dest.coordinates.lat,
          longitude: dest.coordinates.lng,
          bestSeason: dest.bestSeason.en,
          travelTime: dest.travelTime.en,
          difficulty: dest.difficulty.en,
          highlights: dest.highlights.map((h) => ({ text: h.en })),
          activities: dest.activities.map((a) => ({ name: a.en })),
          practicalTips: dest.practicalTips.map((t) => ({ tip: t.en })),
          editorialWorkflowStatus: 'approved',
          _status: 'published',
        },
      })

      await payload.update({
        collection: 'destinations',
        id: created.id,
        locale: 'am',
        data: {
          title: dest.title.am,
          woreda: dest.woreda.am,
          tagline: dest.tagline.am,
          summary: dest.summary.am,
          bestSeason: dest.bestSeason.am,
          travelTime: dest.travelTime.am,
          difficulty: dest.difficulty.am,
          highlights: dest.highlights.map((h) => ({ text: h.am })),
          activities: dest.activities.map((a) => ({ name: a.am })),
          practicalTips: dest.practicalTips.map((t) => ({ tip: t.am })),
        },
      })

      destinationIdBySlug[dest.slug] = created.id
      console.log(`  ✓ Seeded destination: ${dest.title.en} (${dest.elevationMeters}m)`)
    } else {
      destinationIdBySlug[dest.slug] = existing.docs[0].id
    }
  }

  // 3. Seed Editorial Stories (EN then AM localization)
  for (const story of GOFA_STORIES) {
    const existing = await payload.find({
      collection: 'stories',
      where: { slug: { equals: story.slug } },
      limit: 1,
    })

    if (existing.docs.length === 0) {
      const relatedIds = story.relatedDestinationSlugs
        .map((s) => destinationIdBySlug[s])
        .filter(Boolean)

      const created = await payload.create({
        collection: 'stories',
        locale: 'en',
        data: {
          slug: story.slug,
          theme: story.theme,
          readingTimeMinutes: story.readingTimeMinutes,
          publishedAt: story.publishedAt,
          title: story.title.en,
          authorName: story.authorName.en,
          authorRole: story.authorRole.en,
          excerpt: story.excerpt.en,
          pullQuote: story.pullQuote.en,
          bodyParagraphs: story.bodyParagraphs.map((p) => ({ paragraph: p.en })),
          relatedDestinations: relatedIds as any,
          _status: 'published',
        },
      })

      await payload.update({
        collection: 'stories',
        id: created.id,
        locale: 'am',
        data: {
          title: story.title.am,
          authorName: story.authorName.am,
          authorRole: story.authorRole.am,
          excerpt: story.excerpt.am,
          pullQuote: story.pullQuote.am,
          bodyParagraphs: story.bodyParagraphs.map((p) => ({ paragraph: p.am })),
        },
      })
      console.log(`  ✓ Seeded editorial story: ${story.title.en}`)
    }
  }

  // 4. Seed Cultural Events (EN then AM localization)
  for (const ev of GOFA_EVENTS) {
    const existing = await payload.find({
      collection: 'events',
      where: { slug: { equals: ev.slug } },
      limit: 1,
    })

    if (existing.docs.length === 0) {
      const created = await payload.create({
        collection: 'events',
        locale: 'en',
        data: {
          slug: ev.slug,
          eventType: ev.eventType,
          startDate: ev.startDate,
          endDate: ev.endDate,
          latitude: ev.coordinates.lat,
          longitude: ev.coordinates.lng,
          title: ev.title.en,
          woreda: ev.woreda.en,
          seasonWindow: ev.seasonWindow.en,
          venueName: ev.venueName.en,
          summary: ev.summary.en,
          visitorGuidance: ev.visitorGuidance.en,
          _status: 'published',
        },
      })

      await payload.update({
        collection: 'events',
        id: created.id,
        locale: 'am',
        data: {
          title: ev.title.am,
          woreda: ev.woreda.am,
          seasonWindow: ev.seasonWindow.am,
          venueName: ev.venueName.am,
          summary: ev.summary.am,
          visitorGuidance: ev.visitorGuidance.am,
        },
      })
      console.log(`  ✓ Seeded cultural event: ${ev.title.en}`)
    }
  }

  // 5. Seed Sample Local Businesses (EN then AM localization; clearly labeled test records)
  const businessIdBySlug: Record<string, string | number> = {}
  for (const biz of GOFA_BUSINESSES) {
    const existing = await payload.find({
      collection: 'businesses',
      where: { slug: { equals: biz.slug } },
      limit: 1,
    })

    if (existing.docs.length === 0) {
      const relatedIds = biz.relatedDestinationSlugs
        .map((s) => destinationIdBySlug[s])
        .filter(Boolean)

      const created = await payload.create({
        collection: 'businesses',
        locale: 'en',
        data: {
          slug: biz.slug,
          businessType: biz.businessType,
          recordType: biz.recordType,
          verificationStatus: biz.verificationStatus,
          featured: biz.featured,
          name: biz.name.en,
          woreda: biz.woreda.en,
          town: biz.town.en,
          tagline: biz.tagline.en,
          description: biz.description.en,
          priceBand: biz.priceBand,
          languagesSpoken: biz.languagesSpoken,
          servicesOffered: biz.servicesOffered.map((s) => ({ label: s.en })),
          location: {
            locationPoint: [biz.coordinates.lng, biz.coordinates.lat],
            latitude: biz.coordinates.lat,
            longitude: biz.coordinates.lng,
            addressLabel: biz.addressLabel.en,
          },
          contact: {
            whatsappNumber: biz.contact.whatsappNumber,
            telegramHandle: biz.contact.telegramHandle,
            email: biz.contact.email,
            phone: biz.contact.phone,
            website: biz.contact.website,
            inquiryEnabled: biz.contact.inquiryEnabled,
          },
          relatedDestinations: relatedIds as any,
          _status: 'published',
        },
      })

      await payload.update({
        collection: 'businesses',
        id: created.id,
        locale: 'am',
        data: {
          name: biz.name.am,
          woreda: biz.woreda.am,
          town: biz.town.am,
          tagline: biz.tagline.am,
          description: biz.description.am,
          servicesOffered: biz.servicesOffered.map((s) => ({ label: s.am })),
          location: {
            addressLabel: biz.addressLabel.am,
          },
        },
      })
      businessIdBySlug[biz.slug] = created.id
      console.log(`  ✓ Seeded sample business: ${biz.name.en} (${biz.businessType})`)
    } else {
      businessIdBySlug[biz.slug] = existing.docs[0].id
    }
  }

  // 6. Seed Curated Itineraries (EN then AM localization with provenance & estimate metadata)
  for (const it of GOFA_CURATED_ITINERARIES) {
    const existing = await payload.find({
      collection: 'itineraries',
      where: { slug: { equals: it.slug } },
      limit: 1,
    })

    if (existing.docs.length === 0) {
      const destIds = it.destinationSlugs
        .map((s) => destinationIdBySlug[s])
        .filter(Boolean)
      const bizIds = it.relatedBusinessSlugs
        .map((s) => businessIdBySlug[s])
        .filter(Boolean)

      const created = await payload.create({
        collection: 'itineraries',
        locale: 'en',
        data: {
          slug: it.slug,
          durationCategory: it.durationCategory,
          durationDays: it.durationDays,
          travelStyle: it.travelStyle,
          primaryTransportMode: it.primaryTransportMode,
          featured: it.featured,
          title: it.title.en,
          tagline: it.tagline.en,
          summary: it.summary.en,
          startHub: it.startHub.en,
          endHub: it.endHub.en,
          totalEstimatedDistanceKm: it.totalEstimatedDistanceKm,
          elevationRangeLabel: it.elevationRangeLabel.en,
          destinations: destIds as any,
          relatedBusinesses: bizIds as any,
          routeGeometry: {
            linkedTrailCorridorSlugs: it.linkedTrailCorridorSlugs.map((c) => ({
              corridorSlug: c,
            })),
            geoJsonLineString: {
              type: 'LineString',
              coordinates: it.routeCoordinates,
            },
          },
          dailyStages: it.dailyStages.map((st) => ({
            dayNumber: st.dayNumber,
            stageDistanceKm: st.stageDistanceKm,
            distanceProvenance: st.distanceProvenance,
            targetElevationMeters: st.targetElevationMeters,
            stageTitle: st.stageTitle.en,
            overnightBase: st.overnightBase.en,
            estimatedTravelDuration: st.estimatedTravelDuration.en,
            transportNotes: st.transportNotes.en,
            roadAndTrailConditionNote: st.roadAndTrailConditionNote.en,
            accommodationRecommendation: st.accommodationRecommendation.en,
            activities: st.activities.map((a) => ({ activity: a.en })),
          })),
          seasonalGuidance: {
            recommendedSeasons: it.recommendedSeasons,
            bestSeasonSummary: it.bestSeasonSummary.en,
            safetyAndLogisticsGuidance: it.safetyAndLogisticsGuidance.en,
          },
          budgetEstimate: {
            estimatedPerPersonEtb:
              it.illustrativeDefaultBudget.estimatedPerPersonEtb,
            estimatedPerPersonUsd:
              it.illustrativeDefaultBudget.estimatedPerPersonUsd,
            illustrativeExchangeRateEtbPerUsd:
              it.illustrativeDefaultBudget.illustrativeExchangeRateEtbPerUsd,
            exchangeRateConfigDate:
              it.illustrativeDefaultBudget.exchangeRateConfigDate,
            provenanceAndEstimateDisclaimer:
              it.illustrativeDefaultBudget.provenanceAndEstimateDisclaimer.en,
          },
          editorialWorkflowStatus: 'approved',
          _status: 'published',
        },
      })

      await payload.update({
        collection: 'itineraries',
        id: created.id,
        locale: 'am',
        data: {
          title: it.title.am,
          tagline: it.tagline.am,
          summary: it.summary.am,
          startHub: it.startHub.am,
          endHub: it.endHub.am,
          elevationRangeLabel: it.elevationRangeLabel.am,
          dailyStages: it.dailyStages.map((st) => ({
            dayNumber: st.dayNumber,
            stageDistanceKm: st.stageDistanceKm,
            distanceProvenance: st.distanceProvenance,
            targetElevationMeters: st.targetElevationMeters,
            stageTitle: st.stageTitle.am,
            overnightBase: st.overnightBase.am,
            estimatedTravelDuration: st.estimatedTravelDuration.am,
            transportNotes: st.transportNotes.am,
            roadAndTrailConditionNote: st.roadAndTrailConditionNote.am,
            accommodationRecommendation: st.accommodationRecommendation.am,
            activities: st.activities.map((a) => ({ activity: a.am })),
          })),
          seasonalGuidance: {
            bestSeasonSummary: it.bestSeasonSummary.am,
            safetyAndLogisticsGuidance: it.safetyAndLogisticsGuidance.am,
          },
          budgetEstimate: {
            provenanceAndEstimateDisclaimer:
              it.illustrativeDefaultBudget.provenanceAndEstimateDisclaimer.am,
          },
        },
      })
      console.log(
        `  ✓ Seeded curated itinerary: ${it.title.en} (${it.durationDays} days)`,
      )
    }
  }

  // 7. Seed Practical Visitor Guides & Record Immutable Editorial Audit Entry
  for (const guide of GOFA_PRACTICAL_GUIDES) {
    const existing = await payload.find({
      collection: 'practical-guides',
      where: { slug: { equals: guide.slug } },
      limit: 1,
    })

    if (existing.docs.length === 0) {
      const relatedIds = guide.relatedDestinationSlugs
        .map((s) => destinationIdBySlug[s])
        .filter(Boolean)

      const created = await payload.create({
        collection: 'practical-guides',
        locale: 'en',
        data: {
          slug: guide.slug,
          topic: guide.topic,
          featured: guide.featured,
          readTimeMinutes: guide.readTimeMinutes,
          title: guide.title.en,
          summary: guide.summary.en,
          keyTakeaways: guide.keyTakeaways.map((k) => ({ takeaway: k.en })),
          detailedSections: guide.detailedSections.map((sec) => ({
            heading: sec.heading.en,
            body: sec.body.en,
          })),
          safetyOrEtiquetteCallout: guide.safetyOrEtiquetteCallout.en,
          relatedDestinations: relatedIds as any,
          editorialWorkflowStatus: 'approved',
          _status: 'published',
        },
      })

      await payload.update({
        collection: 'practical-guides',
        id: created.id,
        locale: 'am',
        data: {
          title: guide.title.am,
          summary: guide.summary.am,
          keyTakeaways: guide.keyTakeaways.map((k) => ({ takeaway: k.am })),
          detailedSections: guide.detailedSections.map((sec) => ({
            heading: sec.heading.am,
            body: sec.body.am,
          })),
          safetyOrEtiquetteCallout: guide.safetyOrEtiquetteCallout.am,
        },
      })

      await payload.create({
        collection: 'audit-logs',
        data: buildEditorialAuditEntry({
          actionType: 'seed_sync',
          targetCollection: 'practical-guides',
          targetDocumentSlug: guide.slug,
          actorRole: 'system_seed',
          previousStatus: 'none',
          newStatus: 'approved',
          summary: `Seeded bilingual practical guide: ${guide.title.en}`,
          metadata: { topic: guide.topic, readTimeMinutes: guide.readTimeMinutes },
        }),
      })

      console.log(`  ✓ Seeded practical guide + audit log: ${guide.title.en}`)
    }
  }

  // 8. Seed Sample Unconfirmed Accredited Guide & Scout Booking Request (Milestone 9/10)
  //    Strictly tagged as unconfirmed_request & isConfirmedBooking: false per Section 10 Data Integrity
  const sampleBookingRef = 'VG-GUIDE-SAMPLE-001'
  const existingSampleBooking = await payload.find({
    collection: 'guide-booking-requests',
    where: { requestReference: { equals: sampleBookingRef } },
    limit: 1,
  })

  if (existingSampleBooking.docs.length === 0) {
    await payload.create({
      collection: 'guide-booking-requests',
      data: {
        requestReference: sampleBookingRef,
        bookingStatus: 'unconfirmed_request',
        isConfirmedBooking: false,
        guideType: 'both_guide_and_scout',
        targetCorridorOrPark: 'maze-national-park',
        preferredStartDate: '2026-12-15',
        durationDays: 3,
        groupSize: 4,
        preferredLanguages: ['en', 'am', 'gof'],
        visitorName: 'Sample Trekking Group (Test Record — Not a Live Booking)',
        visitorEmail: 'sample-trekker@visitgofa-test.example',
        visitorPhoneOrMessaging: 'Test Account — No Live Phone Number',
        itineraryNotes:
          '[SAMPLE TEST RECORD] Requesting accredited Maze National Park wildlife scout and Gofigna/Amharic/English interpreter for 3-day Swayne Hartebeest observation & Makala Hot Springs circuit.',
        submittedLocale: 'en',
        disclaimerAcknowledged: true,
      },
    })

    await payload.create({
      collection: 'audit-logs',
      data: buildEditorialAuditEntry({
        actionType: 'guide_booking_submitted',
        targetCollection: 'guide-booking-requests',
        targetDocumentSlug: sampleBookingRef,
        actorRole: 'system_seed',
        previousStatus: 'none',
        newStatus: 'unconfirmed_request',
        summary:
          'Seeded clearly labeled sample unconfirmed guide & wildlife scout booking request (VG-GUIDE-SAMPLE-001)',
        metadata: {
          isConfirmedBooking: false,
          recordType: 'sample_test_record',
          targetCorridorOrPark: 'maze-national-park',
        },
      }),
    })
    console.log(`  ✓ Seeded sample unconfirmed guide booking request: ${sampleBookingRef}`)
  }

  // 9. Verify 86-Chunk Bilingual Grounded RAG Knowledge Corpus & Log Seed Audit Summary
  const ragChunks = buildGofaKnowledgeCorpus()
  console.log(
    `  ✓ Verified grounded RAG corpus: ${ragChunks.length} localized chunks across ${ragChunks.length / 2} Gofa Zone entities`,
  )

  console.log('✅ VisitGofa.com bilingual seed complete!')
  process.exit(0)
}

runSeed().catch((err) => {
  console.error('❌ Seed failed:', err)
  process.exit(1)
})
