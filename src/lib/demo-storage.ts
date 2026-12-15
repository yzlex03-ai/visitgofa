// The demo accepts synthetic submissions only on a private loopback database.
// Never infer permission to collect visitor details from a hosted database URL.
export function demoStorageEnabled(): boolean {
  if (process.env.VERCEL || process.env.VERCEL_ENV) return false
  try {
    const uri = new URL(process.env.DATABASE_URI || '')
    return ['postgresql:', 'postgres:'].includes(uri.protocol) &&
      ['127.0.0.1', 'localhost', '[::1]'].includes(uri.hostname) &&
      !uri.search
  } catch {
    return false
  }
}

export const readOnlyNotice = {
  en: 'This public demo does not accept inquiries or guide requests. No details are saved, no one is contacted and no booking is made.',
  am: 'በዚህ የሙከራ ገጽ ላይ ለንግድ ድርጅቶች ወይም ለአስጎብኚዎች ጥያቄ መላክ አይቻልም። መረጃ አይመዘገብም፣ ማንም ሰው አይገናኝም፣ ቦታም አይያዝም።',
}
