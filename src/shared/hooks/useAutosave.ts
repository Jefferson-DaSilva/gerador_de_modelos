import { useCallback, useEffect, useRef } from 'react'

export function useAutosaveCallback<T>(
  save: (data: T) => Promise<void>,
  delay = 500,
) {
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const abortRef = useRef<AbortController | null>(null)
  const pendingRef = useRef<T | null>(null)

  const performSave = useCallback(
    async (data: T) => {
      abortRef.current?.abort()
      const controller = new AbortController()
      abortRef.current = controller

      try {
        await save(data)
      } catch {
        // error handled by caller
      }
    },
    [save],
  )

  const schedule = useCallback(
    (data: T) => {
      pendingRef.current = data
      if (timerRef.current) {
        clearTimeout(timerRef.current)
      }
      timerRef.current = setTimeout(() => {
        const pending = pendingRef.current
        if (pending) {
          performSave(pending)
        }
      }, delay)
    },
    [delay, performSave],
  )

  const flush = useCallback(async () => {
    if (timerRef.current) {
      clearTimeout(timerRef.current)
      timerRef.current = null
    }
    const data = pendingRef.current
    pendingRef.current = null
    if (data) {
      await performSave(data)
    }
  }, [performSave])

  const cancel = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current)
      timerRef.current = null
    }
    pendingRef.current = null
  }, [])

  const isPending = pendingRef.current !== null

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current)
      }
      abortRef.current?.abort()
    }
  }, [])

  return { schedule, flush, cancel, isPending }
}
