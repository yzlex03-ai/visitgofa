import type { CollectionConfig } from 'payload'
import {
  isAdmin,
  isAdminOrEditor,
  publishedOrAuthenticated,
} from '../access/roles'

export const PracticalGuides: CollectionConfig = {
  slug: 'practical-guides',
  admin: {
    useAsTitle: 'title',
    defaultColumns: [
      'title',
      'topic',
      'featured',
      'editorialWorkflowStatus',
      '_status',
    ],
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
      type: 'row',
      fields: [
        {
          name: 'slug',
          type: 'text',
          required: true,
          unique: true,
          index: true,
        },
        {
          name: 'topic',
          type: 'select',
          required: true,
          index: true,
          options: [
            { label: 'Transport & Road Corridors', value: 'transport_and_roads' },
            { label: 'Altitude, Microclimates & Health', value: 'altitude_and_health' },
            { label: 'Cultural Etiquette & Photography Consent', value: 'cultural_etiquette' },
            { label: 'Cash (ETB), Banking, Telebirr & Connectivity', value: 'money_and_connectivity' },
            { label: 'Packing Checklist & Gear', value: 'packing_and_gear' },
            { label: 'Tourism Bureau Registration & Safety', value: 'bureau_and_safety' },
          ],
        },
        {
          name: 'readTimeMinutes',
          type: 'number',
          required: true,
          defaultValue: 4,
          min: 1,
          max: 30,
        },
        {
          name: 'featured',
          type: 'checkbox',
          defaultValue: true,
        },
      ],
    },
    {
      name: 'title',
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
      name: 'keyTakeaways',
      type: 'array',
      required: true,
      fields: [
        {
          name: 'takeaway',
          type: 'text',
          required: true,
          localized: true,
        },
      ],
    },
    {
      name: 'detailedSections',
      type: 'array',
      required: true,
      fields: [
        {
          name: 'heading',
          type: 'text',
          required: true,
          localized: true,
        },
        {
          name: 'body',
          type: 'textarea',
          required: true,
          localized: true,
        },
      ],
    },
    {
      name: 'safetyOrEtiquetteCallout',
      type: 'textarea',
      required: true,
      localized: true,
    },
    {
      name: 'relatedDestinations',
      type: 'relationship',
      relationTo: 'destinations',
      hasMany: true,
    },
    {
      name: 'editorialWorkflowStatus',
      type: 'select',
      required: true,
      defaultValue: 'approved',
      options: [
        { label: 'Draft', value: 'draft' },
        { label: 'In Editorial Review', value: 'in_review' },
        { label: 'Approved for Publication', value: 'approved' },
      ],
    },
  ],
}
