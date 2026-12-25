// Saved places live only in this browser (localStorage). Nothing is sent
// anywhere and there is no account.
export const SAVED_PLACES_KEY = 'visitgofa:saved-places'
export const SAVED_PLACES_EVENT = 'visitgofa:saved-places-changed'
const MAX_SAVED = 30

export function readSavedPlaces(): string[] {
  try {
    const raw = window.localStorage.getItem(SAVED_PLACES_KEY)
    const parsed: unknown = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed.filter((s): s is string => typeof s === 'string').slice(0, MAX_SAVED) : []
  } catch {
    return []
  }
}

export function writeSavedPlaces(slugs: string[]) {
  try {
    window.localStorage.setItem(SAVED_PLACES_KEY, JSON.stringify(Array.from(new Set(slugs)).slice(0, MAX_SAVED)))
  } catch {
    // Storage can be full or blocked; the button then simply doesn't keep it.
  }
  window.dispatchEvent(new Event(SAVED_PLACES_EVENT))
}
