import type { CollectionConfig } from 'payload'
import {
  businessInquiryReadAccess,
  businessInquiryUpdateAccess,
  isAdmin,
  isAdminOrEditor,
  isAdminOrEditorField,
} from '../access/roles'

export const BusinessInquiries: CollectionConfig = {
  slug: 'business-inquiries',
  admin: {
    useAsTitle: 'referenceCode',
    defaultColumns: [
      'referenceCode',
      'businessSlug',
      'preferredChannel',
      'travelDateWindow',
      'partySize',
      'status',
      'createdAt',
    ],
    group: 'Local Directory',
    description:
      'Structured visitor inquiries for Gofa Zone businesses. Protected by RBAC so visitor PII is never publicly readable.',
  },
  access: {
    // Inquiries are created server-side via POST /api/businesses/inquire (using overrideAccess after rate-limit & spam checks)
    // or manually by admins/editors in the CMS. Direct unauthenticated Payload REST creation is disabled to prevent spam bypass.
    create: isAdminOrEditor,
    read: businessInquiryReadAccess,
    update: businessInquiryUpdateAccess,
    delete: isAdmin,
  },
  fields: [
    {
      name: 'referenceCode',
      type: 'text',
      required: true,
      unique: true,
      index: true,
      admin: {
        readOnly: true,
        description: 'Non-PII reference token returned to the visitor upon submission.',
      },
    },
    {
      type: 'row',
      fields: [
        {
          name: 'business',
          type: 'relationship',
          relationTo: 'businesses',
          index: true,
        },
        {
          name: 'businessSlug',
          type: 'text',
          required: true,
          index: true,
        },
        {
          name: 'businessRecordType',
          type: 'select',
          required: true,
          defaultValue: 'sample_test_record',
          options: [
            { label: 'Verified Real Business', value: 'verified_partner' },
            { label: 'Sample / Test Record', value: 'sample_test_record' },
          ],
          admin: {
            readOnly: true,
          },
        },
      ],
    },
    {
      name: 'businessOwner',
      type: 'relationship',
      relationTo: 'users',
      index: true,
      admin: {
        position: 'sidebar',
        description: 'Optional linked business_owner user allowed to view this inquiry.',
      },
      access: {
        update: isAdminOrEditorField,
      },
    },
    {
      type: 'row',
      fields: [
        {
          name: 'visitorName',
          type: 'text',
          required: true,
          maxLength: 120,
        },
        {
          name: 'visitorEmail',
          type: 'email',
          required: true,
        },
        {
          name: 'visitorPhone',
          type: 'text',
          maxLength: 40,
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'preferredChannel',
          type: 'select',
          required: true,
          defaultValue: 'structured_form',
          options: [
            { label: 'WhatsApp', value: 'whatsapp' },
            { label: 'Telegram', value: 'telegram' },
            { label: 'Email', value: 'email' },
            { label: 'Website Contact', value: 'website' },
            { label: 'Structured Inquiry Form', value: 'structured_form' },
          ],
        },
        {
          name: 'preferredLocale',
          type: 'select',
          required: true,
          defaultValue: 'en',
          options: [
            { label: 'English (en)', value: 'en' },
            { label: 'አማርኛ (am)', value: 'am' },
          ],
        },
        {
          name: 'travelDateWindow',
          type: 'text',
          required: true,
          maxLength: 80,
        },
        {
          name: 'partySize',
          type: 'number',
          required: true,
          min: 1,
          max: 50,
          defaultValue: 2,
        },
      ],
    },
    {
      name: 'message',
      type: 'textarea',
      required: true,
      maxLength: 1500,
    },
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'received',
      index: true,
      admin: {
        position: 'sidebar',
      },
      options: [
        { label: 'Received (Pending Review)', value: 'received' },
        { label: 'Forwarded to Verified Business', value: 'forwarded' },
        { label: 'Responded', value: 'responded' },
        { label: 'Archived / Closed', value: 'closed' },
        { label: 'Flagged as Spam', value: 'spam_blocked' },
      ],
    },
    {
      name: 'securityMeta',
      type: 'group',
      label: 'Abuse & Rate-Limit Telemetry',
      admin: {
        position: 'sidebar',
      },
      access: {
        read: isAdminOrEditorField,
        update: isAdminOrEditorField,
      },
      fields: [
        {
          name: 'clientIpHash',
          type: 'text',
          admin: {
            readOnly: true,
            description: 'One-way SHA-256 prefix hash of requester IP for rate-limit auditing (raw IP is not stored).',
          },
        },
        {
          name: 'channelVerifiedAtSubmission',
          type: 'checkbox',
          defaultValue: false,
          admin: {
            readOnly: true,
          },
        },
      ],
    },
  ],
}
