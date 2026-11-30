import type { CollectionConfig } from 'payload'
import { isAdmin, isAdminOrEditor, publishedOrAuthenticated } from '../access/roles'

export const Destinations: CollectionConfig = {
  slug: 'destinations',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'category', 'woreda', 'elevationMeters', 'editorialWorkflowStatus', '_status'],
    group: 'Tourism Content',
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
          name: 'category',
          type: 'select',
          required: true,
          defaultValue: 'nature',
          options: [
            { label: 'Nature & Highlands', value: 'nature' },
            { label: 'Living Culture', value: 'culture' },
            { label: 'Historical Heritage', value: 'history' },
            { label: 'Trekking & Adventure', value: 'adventure' },
            { label: 'Local Experiences', value: 'experiences' },
          ],
        },
        {
          name: 'woreda',
          type: 'text',
          required: true,
          localized: true,
        },
        {
          name: 'featured',
          type: 'checkbox',
          defaultValue: false,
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
      name: 'story',
      type: 'richText',
      localized: true,
    },
    {
      name: 'heroMedia',
      type: 'upload',
      relationTo: 'media',
    },
    {
      name: 'gallery',
      type: 'array',
      fields: [
        {
          name: 'media',
          type: 'upload',
          relationTo: 'media',
          required: true,
        },
        {
          name: 'caption',
          type: 'text',
          localized: true,
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'elevationMeters',
          type: 'number',
          required: true,
          min: 400,
          max: 4500,
        },
        {
          name: 'distanceFromSawlaKm',
          type: 'number',
          required: true,
          min: 0,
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
      type: 'row',
      fields: [
        {
          name: 'bestSeason',
          type: 'text',
          required: true,
          localized: true,
        },
        {
          name: 'travelTime',
          type: 'text',
          required: true,
          localized: true,
        },
        {
          name: 'difficulty',
          type: 'text',
          required: true,
          localized: true,
        },
      ],
    },
    {
      name: 'highlights',
      type: 'array',
      fields: [
        {
          name: 'text',
          type: 'text',
          required: true,
          localized: true,
        },
      ],
    },
    {
      name: 'activities',
      type: 'array',
      fields: [
        {
          name: 'name',
          type: 'text',
          required: true,
          localized: true,
        },
      ],
    },
    {
      name: 'practicalTips',
      type: 'array',
      fields: [
        {
          name: 'tip',
          type: 'textarea',
          required: true,
          localized: true,
        },
      ],
    },
    {
      name: 'editorialWorkflowStatus',
      type: 'select',
      required: true,
      defaultValue: 'approved',
      admin: {
        position: 'sidebar',
        description: 'Editorial review & tourism bureau verification stage',
      },
      options: [
        { label: 'Draft in Progress', value: 'draft_review' },
        { label: 'Pending Bureau Review', value: 'pending_approval' },
        { label: 'Approved for Public Portal', value: 'approved' },
      ],
    },
  ],
}
