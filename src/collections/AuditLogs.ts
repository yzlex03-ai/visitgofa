import type { CollectionConfig } from 'payload'
import { isAdmin, isAdminOrEditor } from '../access/roles'

export interface EditorialAuditInput {
  actionType:
    | 'create'
    | 'update'
    | 'status_transition'
    | 'verification_review'
    | 'seed_sync'
  targetCollection:
    | 'destinations'
    | 'businesses'
    | 'business-inquiries'
    | 'guide-booking-requests'
    | 'itineraries'
    | 'stories'
    | 'events'
    | 'practical-guides'
    | 'categories'
  targetDocumentSlug: string
  actorRole: 'admin' | 'editor' | 'business_owner' | 'system_seed'
  actorEmail?: string
  previousStatus?: string
  newStatus?: string
  summary: string
  metadata?: Record<string, unknown>
}

export function buildEditorialAuditEntry(input: EditorialAuditInput) {
  return {
    ...input,
    recordedAtIso: new Date().toISOString(),
  }
}

export const AuditLogs: CollectionConfig = {
  slug: 'audit-logs',
  admin: {
    useAsTitle: 'summary',
    defaultColumns: [
      'actionType',
      'targetCollection',
      'targetDocumentSlug',
      'actorRole',
      'newStatus',
      'createdAt',
    ],
    group: 'Editorial Governance',
  },
  access: {
    // Master Prompt Section 5D: Audit trail is strictly restricted to admins and editors
    read: isAdminOrEditor,
    create: isAdminOrEditor,
    // Audit logs are immutable once written
    update: () => false,
    delete: isAdmin,
  },
  fields: [
    {
      type: 'row',
      fields: [
        {
          name: 'actionType',
          type: 'select',
          required: true,
          index: true,
          options: [
            { label: 'Create Record', value: 'create' },
            { label: 'Update Record', value: 'update' },
            { label: 'Editorial Status Transition', value: 'status_transition' },
            { label: 'Bureau Verification Review', value: 'verification_review' },
            { label: 'Automated Seed Sync', value: 'seed_sync' },
          ],
        },
        {
          name: 'targetCollection',
          type: 'select',
          required: true,
          index: true,
          options: [
            { label: 'Destinations', value: 'destinations' },
            { label: 'Businesses', value: 'businesses' },
            { label: 'Business Inquiries', value: 'business-inquiries' },
            { label: 'Guide Booking Requests', value: 'guide-booking-requests' },
            { label: 'Itineraries', value: 'itineraries' },
            { label: 'Stories', value: 'stories' },
            { label: 'Events', value: 'events' },
            { label: 'Practical Guides', value: 'practical-guides' },
            { label: 'Categories', value: 'categories' },
          ],
        },
        {
          name: 'targetDocumentSlug',
          type: 'text',
          required: true,
          index: true,
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'actorRole',
          type: 'select',
          required: true,
          defaultValue: 'editor',
          options: [
            { label: 'Administrator', value: 'admin' },
            { label: 'Editorial Staff', value: 'editor' },
            { label: 'Business Owner', value: 'business_owner' },
            { label: 'System Seed', value: 'system_seed' },
          ],
        },
        {
          name: 'actorEmail',
          type: 'text',
        },
        {
          name: 'previousStatus',
          type: 'text',
        },
        {
          name: 'newStatus',
          type: 'text',
        },
      ],
    },
    {
      name: 'summary',
      type: 'text',
      required: true,
    },
    {
      name: 'metadata',
      type: 'json',
    },
  ],
}
