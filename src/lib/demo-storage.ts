// The host is a production-only opt-in. Never use a preview's inherited URI.
export function hostedDemoEnabled(): boolean {
  const host = process.env.VISITGOFA_DEMO_HOST
  if (process.env.VERCEL_ENV !== 'production' || !host || !process.env.PAYLOAD_SECRET) return false
  try {
    const uri = new URL(process.env.VISITGOFA_DEMO_DATABASE_URI || '')
    const pooled = host.replace('.', '-pooler.')
    return /^ep-[a-z0-9-]+[.][a-z0-9.-]+[.]neon[.]tech$/.test(host) &&
      [host, pooled].includes(uri.hostname) && ['postgres:', 'postgresql:'].includes(uri.protocol) &&
      uri.username === 'visitgofa_demo' && !!uri.password && uri.pathname === '/neondb' && (!uri.port || uri.port === '5432') &&
      uri.searchParams.get('sslmode') === 'verify-full' &&
      uri.searchParams.getAll('sslmode').length === 1 &&
      Array.from(uri.searchParams.keys()).every(key => ['sslmode', 'channel_binding', 'application_name'].includes(key))
  } catch {
    return false
  }
}

export function demoStorageEnabled(): boolean {
  if (process.env.VERCEL || process.env.VERCEL_ENV) return hostedDemoEnabled()
  try {
    const uri = new URL(process.env.DATABASE_URI || '')
    return ['postgresql:', 'postgres:'].includes(uri.protocol) &&
      ['127.0.0.1', 'localhost', '[::1]'].includes(uri.hostname) &&
      !uri.search
  } catch {
    return false
  }
}

// Never fall back to shared credentials on a hosted build.
export function storageUri(): string | undefined {
  if (process.env.VERCEL || process.env.VERCEL_ENV) {
    return hostedDemoEnabled() ? process.env.VISITGOFA_DEMO_DATABASE_URI : undefined
  }
  return process.env.DATABASE_URI?.trim()
}

export const readOnlyNotice = {
  en: 'This public demo does not accept inquiries or guide requests. No details are saved, no one is contacted and no booking is made.',
  am: 'በዚህ የሙከራ ገጽ ላይ ለንግድ ድርጅቶች ወይም ለአስጎብኚዎች ጥያቄ መላክ አይቻልም። መረጃ አይመዘገብም፣ ማንም ሰው አይገናኝም፣ ቦታም አይያዝም።',
}

export const sampleNotice = {
  en: 'Save a practice request using a fictional visitor. Only your selections and preset sample details are saved. Nobody is contacted and no booking is made.',
  am: 'በምናባዊ ጎብኚ ስም የሙከራ ጥያቄ ይመዝግቡ። የሚቀመጠው የመረጡት አማራጭና አስቀድሞ የተዘጋጀው የሙከራ መረጃ ብቻ ነው። ጥያቄው ለማንም አይላክም፣ ቦታም አይያዝም።',
}

// The hosted API accepts selections only. Let the existing schemas check
// enums, ranges, honeypot and slugs after injecting the fixed identity.
export function sampleInput(raw: unknown, kind: 'guide' | 'inquiry'): unknown {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null
  const data = raw as Record<string, unknown>
  const allowed = ['demo', 'partySize', 'preferredLocale', 'honeypotWebsite',
    ...(kind === 'guide'
      ? ['serviceType', 'targetRouteOrDestinationSlug', 'requestedLanguages', 'durationDays']
      : ['businessSlug'])]
  if (data.demo !== true || Object.keys(data).some(key => !allowed.includes(key)) ||
      typeof data.partySize !== 'number') return null
  if (kind === 'guide' && (typeof data.durationDays !== 'number' ||
      !Array.isArray(data.requestedLanguages) || data.requestedLanguages.length > 4 ||
      new Set(data.requestedLanguages).size !== data.requestedLanguages.length)) return null

  const sample = 'VisitGofa public demo only'
  return {
    ...data, visitorName: 'Demo Visitor', visitorEmail: 'demo@example.invalid',
    ...(kind === 'guide'
      ? { targetStartDate: sample, specialRequirements: sample }
      : { travelDateWindow: sample, message: sample }),
  }
}
