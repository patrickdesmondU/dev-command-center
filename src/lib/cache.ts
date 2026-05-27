import { storage } from '@/lib/storage'

const CACHE_TTL_MS = 5 * 60 * 1000 // 5 minutes

interface CacheEntry<T> {
  data: T
  timestamp: number
}

/**
 * Read from cache. Returns the data regardless of age (caller decides what to do with stale data).
 * Returns null only if the key has never been written.
 */
export function readCache<T>(key: string): { data: T; isStale: boolean } | null {
  const entry = storage.get<CacheEntry<T> | null>(key, null)
  if (!entry) return null
  return {
    data: entry.data,
    isStale: Date.now() - entry.timestamp > CACHE_TTL_MS,
  }
}

/**
 * Write data to cache with the current timestamp.
 */
export function writeCache<T>(key: string, data: T): void {
  storage.set<CacheEntry<T>>(key, { data, timestamp: Date.now() })
}

/**
 * Clear a specific cache entry.
 */
export function clearCache(key: string): void {
  storage.remove(key)
}

/**
 * Returns true if the cache entry is missing or older than TTL.
 */
export function isCacheStale(key: string): boolean {
  const entry = storage.get<CacheEntry<unknown> | null>(key, null)
  if (!entry) return true
  return Date.now() - entry.timestamp > CACHE_TTL_MS
}

/**
 * Returns a human-readable "last updated" string.
 */
export function cacheAge(key: string): string {
  const entry = storage.get<CacheEntry<unknown> | null>(key, null)
  if (!entry) return 'never'
  const ageMs = Date.now() - entry.timestamp
  const mins = Math.floor(ageMs / 60000)
  if (mins < 1) return 'just now'
  if (mins === 1) return '1m ago'
  if (mins < 60) return `${mins}m ago`
  return `${Math.floor(mins / 60)}h ago`
}