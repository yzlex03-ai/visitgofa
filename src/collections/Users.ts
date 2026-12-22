import type { CollectionConfig } from 'payload'
import { isAdminField, userReadAccess } from '../access/roles'

export const Users: CollectionConfig = {
  slug: 'users',
  auth: true,
  admin: {
    useAsTitle: 'email',
    defaultColumns: ['name', 'email', 'role'],
  },
  access: {
    read: userReadAccess,
    create: ({ req: { user } }) => user?.role === 'admin',
    update: ({ req: { user }, id }) => user?.role === 'admin' || user?.id === id,
    delete: ({ req: { user } }) => user?.role === 'admin',
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
    },
    {
      name: 'role',
      type: 'select',
      required: true,
      defaultValue: 'editor',
      access: {
        create: isAdminField,
        update: isAdminField,
      },
      options: [
        { label: 'Administrator', value: 'admin' },
        { label: 'Tourism Editor', value: 'editor' },
        { label: 'Local Business Partner', value: 'business_owner' },
      ],
    },
  ],
}
