import createMiddleware from 'next-intl/middleware'
import { routing } from './i18n/routing'

export default createMiddleware(routing)

export const config = {
  // Skip Payload admin panel, API routes, and static assets
  matcher: ['/((?!admin|api|_next|_vercel|.*\\..*).*)'],
}
