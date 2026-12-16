import type { Access, FieldAccess, Where } from 'payload'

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

export const userReadAccess: Access = ({ req: { user } }) => {
  if (!user) return false
  if (user.role === 'admin' || user.role === 'editor') return true
  const query: Where = {
    id: {
      equals: user.id,
    },
  }
  return query
}

export const publishedOrAuthenticated: Access = ({ req: { user } }) => {
  if (user && (user.role === 'admin' || user.role === 'editor')) {
    return true
  }
  const query: Where = {
    _status: {
      equals: 'published',
    },
  }
  return query
}

export const businessReadAccess: Access = ({ req: { user } }) => {
  if (user && (user.role === 'admin' || user.role === 'editor')) {
    return true
  }
  if (user?.role === 'business_owner') {
    const query: Where = {
      or: [
        { _status: { equals: 'published' } },
        { owner: { equals: user.id } },
      ],
    }
    return query
  }
  const query: Where = {
    _status: {
      equals: 'published',
    },
  }
  return query
}

export const businessUpdateAccess: Access = ({ req: { user } }) => {
  if (user && (user.role === 'admin' || user.role === 'editor')) {
    return true
  }
  if (user?.role === 'business_owner') {
    const query: Where = {
      owner: {
        equals: user.id,
      },
    }
    return query
  }
  return false
}

export const businessInquiryReadAccess: Access = ({ req: { user } }) => {
  if (!user) return false
  if (user.role === 'admin' || user.role === 'editor') {
    return true
  }
  if (user.role === 'business_owner') {
    const query: Where = {
      businessOwner: {
        equals: user.id,
      },
    }
    return query
  }
  return false
}

export const businessInquiryUpdateAccess: Access = ({ req: { user } }) => {
  if (!user) return false
  if (user.role === 'admin' || user.role === 'editor') {
    return true
  }
  if (user.role === 'business_owner') {
    const query: Where = {
      businessOwner: {
        equals: user.id,
      },
    }
    return query
  }
  return false
}
