import type { FocusEvent } from 'react'

export function revealKeyboardFocus(event: FocusEvent<HTMLElement>) {
  const control = event.target
  if (!control.matches(':focus-visible')) return

  // Native scrolling can outlast a focus change. Wait for a stable
  // position, but yield to the next visitor input.
  const controller = new AbortController()
  const cancel = () => controller.abort()
  for (const type of ['blur', 'keydown', 'pointerdown', 'touchstart', 'wheel']) {
    document.addEventListener(type, cancel, { capture: true, signal: controller.signal })
  }

  let previous = window.scrollY
  let steady = 0
  function revealWhenStill() {
    if (controller.signal.aborted) return
    if (document.activeElement !== control) return cancel()
    steady = previous === window.scrollY ? steady + 1 : 0
    previous = window.scrollY
    if (steady < 2) {
      requestAnimationFrame(revealWhenStill)
      return
    }
    cancel()

    const header = document.querySelector('header')
    const top = header && getComputedStyle(header).position === 'sticky'
      ? header.getBoundingClientRect().bottom : 0
    const bounds = control.getBoundingClientRect()
    // Include the field label when both fit above the bottom edge.
    const label = control instanceof HTMLInputElement || control instanceof HTMLSelectElement ||
      control instanceof HTMLTextAreaElement ? control.labels?.[0] : null
    const labelTop = label?.getBoundingClientRect().top ?? bounds.top
    const start = bounds.bottom - labelTop <= window.innerHeight - top - 16
      ? Math.min(bounds.top, labelTop) : bounds.top
    if (start < top + 8 || bounds.bottom > window.innerHeight - 8) {
      const offset = (start + bounds.bottom - top - window.innerHeight) / 2
      window.scrollBy({ top: offset, behavior: 'instant' })
    }
  }
  requestAnimationFrame(revealWhenStill)
}
