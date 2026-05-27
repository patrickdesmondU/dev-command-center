'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { readCache, writeCache, cacheAge } from '@/lib/cache'

interface UseCachedFetchResult<T> {
  data: T | null
  loading: boolean
  refreshing: boolean
  error: string | null
  lastUpdated: string
  refresh: () => void
}

export function useCachedFetch<T>(
  cacheKey: string,
  fetcher: () => Promise<T>,
  enabled: boolean = true
): UseCachedFetchResult<T> {
  // Always start with null — never read localStorage during SSR
  const [data, setData] = useState<T | null>(null)
  const [loading, setLoading] = useState(false)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [lastUpdated, setLastUpdated] = useState('never')
  const fetcherRef = useRef(fetcher)
  fetcherRef.current = fetcher

  const doFetch = useCallback(
    async (isBackground: boolean) => {
      if (!enabled) return
      if (isBackground) setRefreshing(true)
      else setLoading(true)
      setError(null)
      try {
        const fresh = await fetcherRef.current()
        writeCache(cacheKey, fresh)
        setData(fresh)
        setLastUpdated('just now')
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Fetch failed')
      } finally {
        setLoading(false)
        setRefreshing(false)
      }
    },
    [cacheKey, enabled]
  )

  // Read cache client-side only (inside useEffect)
  useEffect(() => {
    if (!enabled) return
    const cached = readCache<T>(cacheKey)
    if (cached) {
      setData(cached.data)
      setLastUpdated(cacheAge(cacheKey))
      if (!cached.isStale) return // fresh cache — no fetch needed
    }
    // No cache or stale — fetch in background if we have data, foreground if empty
    doFetch(Boolean(cached))
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, cacheKey])

  const refresh = useCallback(() => doFetch(false), [doFetch])

  return { data, loading, refreshing, error, lastUpdated, refresh }
}