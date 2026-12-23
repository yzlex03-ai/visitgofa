import { notFound } from 'next/navigation'

// Any address inside a language that matches no page gets the localized
// not-found page, instead of the framework's bare one with no lang attribute.
export default function CatchAll() {
  notFound()
}
