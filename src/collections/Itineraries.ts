import type { CollectionConfig } from 'payload'
import {
  isAdmin,
  isAdminOrEditor,
  isAdminOrEditorField,
  publishedOrAuthenticated,
} from '../access/roles'

export const Itineraries: CollectionConfig = {
  slug: 'itineraries',
  admin: {
    useAsTitle: 'title',
    defaultColumns: [
      'title',
      'durationCategory',
      'durationDays',
      'travelStyle',
      'primaryTransportMode',
      'editorialWorkflowStatus',
      '_status',
    ],
    group: 'Travel Planning',
    description:
      'Curated and custom multi-day Gofa Zone itineraries with explicit data provenance distinguishing verified geographic measurements from illustrative planning estimates.',
  },
  versions: {
    drafts: {
      autosave: {
        interval: 1500,
      },
      schedulePublish: true,
    },
    maxPerDoc: 25,
  },
  access: {
    read: publishedOrAuthenticated,
    create: isAdminOrEditor,
    update: isAdminOrEditor,
    delete: isAdmin,
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
      localized: true,
    },
    {
      name: 'slug',
      type: 'text',
      required: true,
      unique: true,
      index: true,
    },
    {
      type: 'row',
      fields: [
        {
          name: 'durationCategory',
          type: 'select',
          required: true,
          index: true,
          defaultValue: 'two_day',
          options: [
            { label: '2-Day Highland & Heritage Short Circuit', value: 'two_day' },
            { label: '4-Day Cloud Forest & Cultural Circuit', value: 'four_day' },
            { label: '7-Day Grand Gofa Overland & Savanna Expedition', value: 'seven_day' },
            { label: 'Custom Route', value: 'custom' },
          ],
        },
        {
          name: 'durationDays',
          type: 'number',
          required: true,
          min: 1,
          max: 21,
          defaultValue: 2,
        },
        {
          name: 'travelStyle',
          type: 'select',
          required: true,
          index: true,
          defaultValue: 'cultural_heritage',
          options: [
            { label: 'Cultural & Royal Heritage', value: 'cultural_heritage' },
            { label: 'Highland Trekking & Cloud Forests', value: 'highland_trekking' },
            { label: 'Overland 4x4 & Wildlife Expedition', value: 'overland_4x4_wildlife' },
            { label: 'Coffee, Honey & Artisan Gastronomy', value: 'agro_culinary' },
          ],
        },
        {
          name: 'primaryTransportMode',
          type: 'select',
          required: true,
          defaultValue: 'mixed_4x4_and_trek',
          options: [
            { label: '4x4 Vehicle + Guided Highland Trekking', value: 'mixed_4x4_and_trek' },
            { label: 'Dedicated High-Clearance 4x4 Overland', value: 'dedicated_4x4' },
            { label: 'Regional Transport + Local Guided Walks', value: 'regional_and_walk' },
          ],
        },
      ],
    },
    {
      name: 'tagline',
      type: 'text',
      required: true,
      localized: true,
    },
    {
      name: 'summary',
      type: 'textarea',
      required: true,
      localized: true,
    },
    {
      type: 'row',
      fields: [
        {
          name: 'startHub',
          type: 'text',
          required: true,
          localized: true,
        },
        {
          name: 'endHub',
          type: 'text',
          required: true,
          localized: true,
        },
        {
          name: 'totalEstimatedDistanceKm',
          type: 'number',
          required: true,
          min: 1,
          admin: {
            description:
              'Cumulative route distance in km across daily stages (derived from corridor geometry or planning estimate).',
          },
        },
        {
          name: 'elevationRangeLabel',
          type: 'text',
          required: true,
          localized: true,
        },
      ],
    },
    {
      name: 'destinations',
      type: 'relationship',
      relationTo: 'destinations',
      hasMany: true,
      required: true,
    },
    {
      name: 'relatedBusinesses',
      type: 'relationship',
      relationTo: 'businesses',
      hasMany: true,
      admin: {
        description:
          'Recommended accommodation, guides, 4x4 providers, or artisan cooperatives along this route.',
      },
    },
    {
      name: 'routeGeometry',
      type: 'group',
      label: 'Route Geometry & Mapped Trail Corridors',
      fields: [
        {
          name: 'linkedTrailCorridorSlugs',
          // Keep the versioned PostgreSQL table name within the identifier limit.
          dbName: 'itinerary_trail_corridors',
          type: 'array',
          admin: {
            description:
              'Slugs from src/data/gofa-trails.ts integrated with GofaMapExplorer rather than duplicating map geometry.',
          },
          fields: [
            {
              name: 'corridorSlug',
              type: 'text',
              required: true,
            },
          ],
        },
        {
          name: 'geoJsonLineString',
          type: 'json',
          admin: {
            description: 'GeoJSON LineString [longitude, latitude] coordinates for the full circuit.',
          },
        },
      ],
    },
    {
      name: 'dailyStages',
      type: 'array',
      required: true,
      minRows: 1,
      fields: [
        {
          type: 'row',
          fields: [
            {
              name: 'dayNumber',
              type: 'number',
              required: true,
              min: 1,
              max: 21,
            },
            {
              name: 'stageDistanceKm',
              type: 'number',
              required: true,
              min: 0,
            },
            {
              name: 'distanceProvenance',
              type: 'select',
              required: true,
              defaultValue: 'corridor_measured',
              options: [
                {
                  label: 'Verified Corridor / Geodesic Measurement',
                  value: 'corridor_measured',
                },
                {
                  label: 'Illustrative Route Planning Estimate',
                  value: 'planning_estimate',
                },
              ],
            },
            {
              name: 'targetElevationMeters',
              type: 'number',
              required: true,
              min: 400,
              max: 4500,
            },
          ],
        },
        {
          name: 'stageTitle',
          type: 'text',
          required: true,
          localized: true,
        },
        {
          type: 'row',
          fields: [
            {
              name: 'overnightBase',
              type: 'text',
              required: true,
              localized: true,
            },
            {
              name: 'estimatedTravelDuration',
              type: 'text',
              required: true,
              localized: true,
            },
            {
              name: 'transportNotes',
              type: 'text',
              required: true,
              localized: true,
            },
          ],
        },
        {
          name: 'roadAndTrailConditionNote',
          type: 'textarea',
          required: true,
          localized: true,
          admin: {
            description:
              'Never claim an unpaved escarpment road is all-weather safe without verification; state seasonal 4x4 requirements clearly.',
          },
        },
        {
          name: 'accommodationRecommendation',
          type: 'text',
          required: true,
          localized: true,
        },
        {
          name: 'activities',
          type: 'array',
          fields: [
            {
              name: 'activity',
              type: 'text',
              required: true,
              localized: true,
            },
          ],
        },
      ],
    },
    {
      name: 'seasonalGuidance',
      type: 'group',
      label: 'Seasonal & Travel Safety Guidance',
      fields: [
        {
          name: 'recommendedSeasons',
          dbName: 'itinerary_seasons',
          // Payload suffixes the versions table alias, but not the enum alias.
          enumName: ({ tableName }) =>
            tableName?.startsWith('_itineraries_v_')
              ? 'enum_itinerary_season_v'
              : 'enum_itinerary_season',
          type: 'select',
          hasMany: true,
          required: true,
          defaultValue: ['dry_highland_peak', 'green_harvest_shoulder'],
          options: [
            {
              label: 'Oct–Feb: Dry Highland & Gazze Festival Season',
              value: 'dry_highland_peak',
            },
            {
              label: 'Mar–May: Spring Blossom & Forest Coffee Flowering',
              value: 'green_harvest_shoulder',
            },
            {
              label: 'Jun–Sep: Heavy Highland Rains (4x4 Mandatory on Escarpments)',
              value: 'heavy_rains_caution',
            },
          ],
        },
        {
          name: 'bestSeasonSummary',
          type: 'textarea',
          required: true,
          localized: true,
        },
        {
          name: 'safetyAndLogisticsGuidance',
          type: 'textarea',
          required: true,
          localized: true,
        },
      ],
    },
    {
      name: 'budgetEstimate',
      type: 'group',
      label: 'Illustrative ETB & USD Budget Estimates (Non-Binding)',
      fields: [
        {
          type: 'row',
          fields: [
            {
              name: 'estimatedPerPersonEtb',
              type: 'number',
              required: true,
              min: 0,
            },
            {
              name: 'estimatedPerPersonUsd',
              type: 'number',
              required: true,
              min: 0,
            },
            {
              name: 'illustrativeExchangeRateEtbPerUsd',
              type: 'number',
              required: true,
              defaultValue: 125,
            },
            {
              name: 'exchangeRateConfigDate',
              type: 'text',
              required: true,
              defaultValue: '2026-11-26',
            },
          ],
        },
        {
          name: 'provenanceAndEstimateDisclaimer',
          type: 'textarea',
          required: true,
          localized: true,
        },
      ],
    },
    {
      name: 'featured',
      type: 'checkbox',
      defaultValue: true,
      admin: {
        position: 'sidebar',
      },
      access: {
        update: isAdminOrEditorField,
      },
    },
    {
      name: 'editorialWorkflowStatus',
      type: 'select',
      required: true,
      defaultValue: 'approved',
      admin: {
        position: 'sidebar',
      },
      access: {
        update: isAdminOrEditorField,
      },
      options: [
        { label: 'Draft in Progress', value: 'draft_review' },
        { label: 'Pending Bureau Review', value: 'pending_approval' },
        { label: 'Approved for Public Portal', value: 'approved' },
      ],
    },
  ],
}
