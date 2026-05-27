'use client'

import { useState, useEffect, useCallback } from 'react'
import { storage } from '@/lib/storage'

/**
 * Type-safe localStorage hook.
 * - SSR safe: returns initialValue on server
 * - Syncs across tabs via storage event
 */
export function useLocalStorage<T>(key: string, initialValue: T) {
  const [value, setValue] = useState<T>(() =>
    storage.get<T>(key, initialValue)
  )

  const set = useCallback(
    (newValue: T | ((prev: T) => T)) => {
      setValue((prev) => {
        const resolved =
          typeof newValue === 'function'
            ? (newValue as (prev: T) => T)(prev)
            : newValue
        storage.set(key, resolved)
        return resolved
      })
    },
    [key]
  )

  // Sync when another tab writes to the same key
  useEffect(() => {
    const handler = (e: StorageEvent) => {
      if (e.key === key && e.newValue !== null) {
        try {
          setValue(JSON.parse(e.newValue))
        } catch {
          // ignore parse errors
        }
      }
    }
    window.addEventListener('storage', handler)
    return () => window.removeEventListener('storage', handler)
  }, [key])

  return [value, set] as const
}