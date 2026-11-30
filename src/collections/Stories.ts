import type { CollectionConfig } from 'payload'
import { isAdmin, isAdminOrEditor, publishedOrAuthenticated } from '../access/roles'

export const Stories: CollectionConfig = {
  slug: 'stories',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'theme', 'readingTimeMinutes', 'publishedAt', '_status'],
    group: 'Tourism Content',
  },
  versions: {
    drafts: {
      autosave: {
        interval: 1500,
      },
      schedulePublish: true,
    },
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
          name: 'theme',
          type: 'select',
          required: true,
          defaultValue: 'cultural_heritage',
          options: [
            { label: 'Cultural Heritage & Craft', value: 'cultural_heritage' },
            { label: 'Highland Ecology & Wildlife', value: 'ecology' },
            { label: 'Coffee, Honey & Gastronomy', value: 'gastronomy' },
            { label: 'Oral History & Royal Chronicles', value: 'history' },
          ],
        },
        {
          name: 'readingTimeMinutes',
          type: 'number',
          required: true,
          defaultValue: 5,
        },
        {
          name: 'publishedAt',
          type: 'date',
          required: true,
        },
      ],
    },
    {
      name: 'authorName',
      type: 'text',
      required: true,
      localized: true,
    },
    {
      name: 'authorRole',
      type: 'text',
      localized: true,
    },
    {
      name: 'excerpt',
      type: 'textarea',
      required: true,
      localized: true,
    },
    {
      name: 'bodyParagraphs',
      type: 'array',
      fields: [
        {
          name: 'paragraph',
          type: 'textarea',
          required: true,
          localized: true,
        },
      ],
    },
    {
      name: 'pullQuote',
      type: 'textarea',
      localized: true,
    },
    {
      name: 'relatedDestinations',
      type: 'relationship',
      relationTo: 'destinations',
      hasMany: true,
    },
  ],
}
