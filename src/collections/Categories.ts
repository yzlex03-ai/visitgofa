import type { CollectionConfig } from 'payload'

export const Categories: CollectionConfig = {
  slug: 'categories',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'slug', 'group'],
  },
  access: {
    read: () => true,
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
      name: 'group',
      type: 'select',
      required: true,
      defaultValue: 'attraction',
      options: [
        { label: 'Attraction (Nature, Culture, History, Adventure)', value: 'attraction' },
        { label: 'Local Business & Service', value: 'business' },
        { label: 'Editorial Story', value: 'story' },
      ],
    },
    {
      name: 'description',
      type: 'textarea',
      localized: true,
    },
  ],
}
