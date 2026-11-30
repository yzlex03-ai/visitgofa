import type { Access, FieldAccess } from 'payload'

export const isAdmin: Access = ({ req: { user } }) => Boolean(user?.role === 'admin')

export const isAdminOrEditor: Access = ({ req: { user } }) =>
  Boolean(user?.role === 'admin' || user?.role === 'editor')

export const isAdminOrEditorOrBusinessOwner: Access = ({ req: { user } }) =>
  Boolean(
    user?.role === 'admin' ||
      user?.role === 'editor' ||
      user?.role === 'business_owner',
  )

export const isAdminField: FieldAccess = ({ req: { user } }) =>
  Boolean(user?.role === 'admin')

export const isAdminOrEditorField: FieldAccess = ({ req: { user } }) =>
  Boolean(user?.role === 'admin' || user?.role === 'editor')

export const publishedOrAuthenticated: Access = ({ req: { user } }) => {
  if (user && (user.role === 'admin' || user.role === 'editor')) {
    return true
  }
  return {
    _status: {
      equals: 'published',
    },
  }
}

export const businessReadAccess: Access = ({ req: { user } }) => {
  if (user && (user.role === 'admin' || user.role === 'editor')) {
    return true
  }
  if (user?.role === 'business_owner') {
    return {
      or: [
        { _status: { equals: 'published' } },
        { owner: { equals: user.id } },
      ],
    }
  }
  return {
    _status: {
      equals: 'published',
    },
  }
}

export const businessUpdateAccess: Access = ({ req: { user } }) => {
  if (user && (user.role === 'admin' || user.role === 'editor')) {
    return true
  }
  if (user?.role === 'business_owner') {
    return {
      owner: {
        equals: user.id,
      },
    }
  }
  return false
}

/**
 * Private visitor inquiry read access (Master Prompt Section 5D: "Never expose private user data").
 * Unauthenticated users cannot read any inquiries. Admins and editors can read all inquiries;
 * authenticated business_owner users can read only inquiries assigned to their user ID.
 */
export const businessInquiryReadAccess: Access = ({ req: { user } }) => {
  if (!user) return false
  if (user.role === 'admin' || user.role === 'editor') {
    return true
  }
  if (user.role === 'business_owner') {
    return {
      businessOwner: {
        equals: user.id,
      },
    }
  }
  return false
}

export const businessInquiryUpdateAccess: Access = ({ req: { user } }) => {
  if (!user) return false
  if (user.role === 'admin' || user.role === 'editor') {
    return true
  }
  if (user.role === 'business_owner') {
    return {
      businessOwner: {
        equals: user.id,
      },
    }
  }
  return false
}
