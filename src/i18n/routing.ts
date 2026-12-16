import { defineRouting } from 'next-intl/routing'

export const routing = defineRouting({
  locales: ['en', 'am'],
  defaultLocale: 'en',
  // Page metadata controls hreflang. Never derive it from request headers.
  alternateLinks: false,
  localePrefix: 'always',
})

export type AppLocale = (typeof routing.locales)[number]
