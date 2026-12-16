'use client'

import { useCallback, useEffect, useRef, type RefObject } from 'react'

export function useInvalidFieldFocus(
  formRef: RefObject<HTMLFormElement | null>,
  fieldErrors: Record<string, string[]>,
) {
  const pending = useRef(false)

  const requestInvalidFieldFocus = useCallback(() => {
    pending.current = true
  }, [])

  useEffect(() => {
    if (!pending.current) return
    pending.current = false

    const firstInvalid = formRef.current?.querySelector<HTMLElement>(
      'input[aria-invalid="true"], select[aria-invalid="true"], textarea[aria-invalid="true"], button[aria-invalid="true"]',
    )
    firstInvalid?.focus({ preventScroll: true })
  }, [fieldErrors, formRef])

  return requestInvalidFieldFocus
}
