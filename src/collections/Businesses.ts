import type { CollectionConfig } from 'payload'
import {
  businessReadAccess,
  businessUpdateAccess,
  isAdmin,
  isAdminOrEditorField,
  isAdminOrEditorOrBusinessOwner,
} from '../access/roles'

export const Businesses: CollectionConfig = {
  slug: 'businesses',
  admin: {
    useAsTitle: 'name',
    defaultColumns: [
      'name',
      'businessType',
      'woreda',
      'verificationStatus',
      'recordType',
      '_status',
    ],
    group: 'Local Directory',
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
    read: businessReadAccess,
    create: isAdminOrEditorOrBusinessOwner,
    update: businessUpdateAccess,
    delete: isAdmin,
  },
  fields: [
    {
      name: 'name',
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
          name: 'businessType',
          type: 'select',
          required: true,
          index: true,
          defaultValue: 'hotel',
          options: [
            { label: 'Hotel', value: 'hotel' },
            { label: 'Guesthouse / Lodge', value: 'guesthouse' },
            { label: 'Restaurant', value: 'restaurant' },
            { label: 'Coffee House', value: 'coffee_house' },
            { label: 'Tour Operator', value: 'tour_operator' },
            { label: 'Local Guide', value: 'local_guide' },
            { label: '4x4 Transport Provider', value: 'transport_4x4' },
            { label: 'Dunguze & Artisan Shop', value: 'dunguze_shop' },
          ],
        },
        {
          name: 'woreda',
          type: 'text',
          required: true,
          localized: true,
        },
        {
          name: 'town',
          type: 'text',
          required: true,
          localized: true,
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
      name: 'description',
      type: 'textarea',
      required: true,
      localized: true,
    },
    {
      type: 'row',
      fields: [
        {
          name: 'priceBand',
          type: 'select',
          required: true,
          defaultValue: 'midrange',
          options: [
            { label: 'Budget', value: 'budget' },
            { label: 'Mid-Range', value: 'midrange' },
            { label: 'Premium', value: 'premium' },
            { label: 'Custom Quote', value: 'custom_quote' },
          ],
        },
        {
          name: 'languagesSpoken',
          type: 'select',
          hasMany: true,
          defaultValue: ['am', 'en'],
          options: [
            { label: 'Amharic (አማርኛ)', value: 'am' },
            { label: 'English', value: 'en' },
            { label: 'Gofatho (ጎፋቶ)', value: 'gof' },
            { label: 'Afaan Oromoo', value: 'om' },
          ],
        },
      ],
    },
    {
      name: 'servicesOffered',
      type: 'array',
      fields: [
        {
          name: 'label',
          type: 'text',
          required: true,
          localized: true,
        },
      ],
    },
    {
      name: 'location',
      type: 'group',
      label: 'Geography & PostGIS Coordinates',
      fields: [
        {
          name: 'locationPoint',
          type: 'point',
          index: true,
          admin: {
            description: 'GeoJSON [longitude, latitude] point for PostGIS spatial indexing.',
          },
        },
        {
          type: 'row',
          fields: [
            {
              name: 'latitude',
              type: 'number',
              required: true,
              min: 5.5,
              max: 7.2,
            },
            {
              name: 'longitude',
              type: 'number',
              required: true,
              min: 36.2,
              max: 37.6,
            },
          ],
        },
        {
          name: 'addressLabel',
          type: 'text',
          required: true,
          localized: true,
          admin: {
            description: 'Verified locality or general area description. Never fabricate street addresses.',
          },
        },
      ],
    },
    {
      name: 'contact',
      type: 'group',
      label: 'Contact & Inquiry Channels',
      fields: [
        {
          type: 'row',
          fields: [
            {
              name: 'whatsappNumber',
              type: 'text',
              admin: {
                description: 'International format without spaces (e.g., +251...). Leave blank for sample records.',
              },
            },
            {
              name: 'telegramHandle',
              type: 'text',
              admin: {
                description: 'Verified Telegram username without @. Leave blank for sample records.',
              },
            },
          ],
        },
        {
          type: 'row',
          fields: [
            {
              name: 'email',
              type: 'email',
            },
            {
              name: 'phone',
              type: 'text',
            },
          ],
        },
        {
          name: 'website',
          type: 'text',
        },
        {
          name: 'inquiryEnabled',
          type: 'checkbox',
          defaultValue: true,
        },
      ],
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
      name: 'relatedDestinations',
      type: 'relationship',
      relationTo: 'destinations',
      hasMany: true,
    },
    {
      name: 'owner',
      type: 'relationship',
      relationTo: 'users',
      admin: {
        position: 'sidebar',
        description: 'Assigned local business partner account.',
      },
      access: {
        update: isAdminOrEditorField,
      },
    },
    {
      name: 'recordType',
      type: 'select',
      required: true,
      defaultValue: 'sample_test_record',
      admin: {
        position: 'sidebar',
        description: 'Distinguishes verified real listings from clearly labeled test/sample records.',
      },
      access: {
        update: isAdminOrEditorField,
      },
      options: [
        { label: 'Verified Real Business', value: 'verified_partner' },
        { label: 'Sample / Test Record', value: 'sample_test_record' },
      ],
    },
    {
      name: 'verificationStatus',
      type: 'select',
      required: true,
      defaultValue: 'pending_review',
      admin: {
        position: 'sidebar',
        description: 'Gofa Zone Tourism Bureau verification badge status.',
      },
      access: {
        update: isAdminOrEditorField,
      },
      options: [
        { label: 'Unverified', value: 'unverified' },
        { label: 'Pending Bureau Review', value: 'pending_review' },
        { label: 'Bureau Verified', value: 'bureau_verified' },
        { label: 'Suspended', value: 'suspended' },
      ],
    },
    {
      name: 'verifiedAt',
      type: 'date',
      admin: {
        position: 'sidebar',
      },
      access: {
        update: isAdminOrEditorField,
      },
    },
    {
      name: 'featured',
      type: 'checkbox',
      defaultValue: false,
      admin: {
        position: 'sidebar',
      },
      access: {
        update: isAdminOrEditorField,
      },
    },
  ],
}
