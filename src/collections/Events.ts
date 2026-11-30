import type { CollectionConfig } from 'payload'
import { isAdmin, isAdminOrEditor, publishedOrAuthenticated } from '../access/roles'

export const Events: CollectionConfig = {
  slug: 'events',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'eventType', 'woreda', 'startDate', '_status'],
    group: 'Tourism Content',
  },
  versions: {
    drafts: true,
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
          name: 'eventType',
          type: 'select',
          required: true,
          defaultValue: 'cultural_festival',
          options: [
            { label: 'Cultural New Year & Gazze Festival', value: 'cultural_festival' },
            { label: 'Weekly Artisan & Spice Market', value: 'weekly_market' },
            { label: 'Coffee & Honey Harvest Celebration', value: 'harvest_event' },
            { label: 'Regional Tourism Forum & Expo', value: 'tourism_expo' },
          ],
        },
        {
          name: 'woreda',
          type: 'text',
          required: true,
          localized: true,
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'startDate',
          type: 'text',
          required: true,
          admin: {
            description: 'ISO date (YYYY-MM-DD) or recurring cadence',
          },
        },
        {
          name: 'endDate',
          type: 'text',
        },
        {
          name: 'seasonWindow',
          type: 'text',
          required: true,
          localized: true,
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'venueName',
          type: 'text',
          required: true,
          localized: true,
        },
        {
          name: 'latitude',
          type: 'number',
          required: true,
        },
        {
          name: 'longitude',
          type: 'number',
          required: true,
        },
      ],
    },
    {
      name: 'summary',
      type: 'textarea',
      required: true,
      localized: true,
    },
    {
      name: 'visitorGuidance',
      type: 'textarea',
      localized: true,
    },
  ],
}
