import { useCallback, useEffect, useRef, useState } from 'react'
import { useDebounce } from '@shared/hooks/useDebounce'

export type SaveStatus = 'idle' | 'saving' | 'saved' | 'error'

export function useAutosave<T>(
  value: T,
  save: (data: T) => Promise<void>,
  delay = 500,
): { status: SaveStatus; error: string | null } {
  const debounced = useDebounce(value, delay)
  const [status, setStatus] = useState<SaveStatus>('idle')
  const [error, setError] = useState<string | null>(null)
  const lastSaved = useRef<T | null>(null)
  const abortRef = useRef<AbortController | null>(null)

  const doSave = useCallback(
    async (data: T) => {
      abortRef.current?.abort()
      const controller = new AbortController()
      abortRef.current = controller

      setStatus('saving')
      setError(null)
      try {
        await save(data)
        if (controller.signal.aborted) return
        lastSaved.current = data
        setStatus('saved')
      } catch (err) {
        if (controller.signal.aborted) return
        setError(err instanceof Error ? err.message : 'Erro ao salvar')
        setStatus('error')
      }
    },
    [save],
  )

  useEffect(() => {
    if (lastSaved.current === null) {
      lastSaved.current = debounced
      return
    }
    if (JSON.stringify(debounced) === JSON.stringify(lastSaved.current)) return
    doSave(debounced)
  }, [debounced, doSave])

  useEffect(() => {
    return () => {
      abortRef.current?.abort()
    }
  }, [])

  if (status === 'saved') {
    return { status, error: null }
  }

  return { status, error }
}
