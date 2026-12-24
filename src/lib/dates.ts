import type { AppLocale } from '@/i18n/routing'

export type DatePrecision = 'day' | 'month' | 'year'

// Dates are stored as Gregorian ISO strings (YYYY-MM-DD). Noon UTC keeps the
// calendar day the same in Ethiopia (UTC+3) and on the server.
function toDate(iso: string) {
  return new Date(`${iso.slice(0, 10)}T12:00:00Z`)
}

const OPTIONS: Record<DatePrecision, Intl.DateTimeFormatOptions> = {
  day: { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' },
  month: { month: 'long', year: 'numeric', timeZone: 'UTC' },
  year: { year: 'numeric', timeZone: 'UTC' },
}

/** Gregorian date, in English or with Amharic month names. */
export function formatGregorian(iso: string, locale: AppLocale, precision: DatePrecision = 'day') {
  return new Intl.DateTimeFormat(locale === 'am' ? 'am-ET' : 'en-GB', OPTIONS[precision]).format(toDate(iso))
}

/** The name of a Gregorian month (1 to 12), in English or Amharic. */
export function formatMonthName(month: number, locale: AppLocale) {
  return new Intl.DateTimeFormat(locale === 'am' ? 'am-ET' : 'en-GB', { month: 'long', timeZone: 'UTC' }).format(
    new Date(Date.UTC(2026, month - 1, 15, 12)),
  )
}

/** The same date in the Ethiopian calendar, e.g. "26 Hedar 2019 E.C." or "26 ኅዳር 2019 ዓ.ም.". */
export function formatEthiopian(iso: string, locale: AppLocale, precision: DatePrecision = 'day') {
  const tag = locale === 'am' ? 'am-ET-u-ca-ethiopic' : 'en-GB-u-ca-ethiopic'
  const text = new Intl.DateTimeFormat(tag, OPTIONS[precision]).format(toDate(iso))
  const suffix = locale === 'am' ? ' ዓ.ም.' : ' E.C.'
  return text.replace(/\s*(AM|ERA1|ዓ\.ም\.?)$/, '') + suffix
}

/**
 * Both calendars. Amharic readers see the Ethiopian date first.
 * Dates without a known day are shown in the Gregorian calendar only.
 */
export function formatDualDate(iso: string, locale: AppLocale, precision: DatePrecision = 'day') {
  // A Gregorian month or year overlaps two Ethiopian months or years, so
  // without a known day show only the calendar the source used.
  if (precision !== 'day') return formatGregorian(iso, locale, precision)
  const greg = formatGregorian(iso, locale, precision)
  const eth = formatEthiopian(iso, locale, precision)
  return locale === 'am' ? `${eth} (${greg})` : `${greg} (${eth})`
}
