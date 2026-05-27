/**
 * localStorage utility
 * All reads/writes go through here for:
 * - SSR safety (Next.js static export still runs in Node during build)
 * - Consistent error handling
 * - Type-safe JSON serialization
 */

export const storage = {
  get<T>(key: string, fallback: T): T {
    if (typeof window === 'undefined') return fallback
    try {
      const raw = window.localStorage.getItem(key)
      if (raw === null) return fallback
      return JSON.parse(raw) as T
    } catch {
      console.warn(`[DCC] Failed to read localStorage key: ${key}`)
      return fallback
    }
  },

  set<T>(key: string, value: T): void {
    if (typeof window === 'undefined') return
    try {
      window.localStorage.setItem(key, JSON.stringify(value))
    } catch (err) {
      // Handles QuotaExceededError gracefully
      console.error(`[DCC] Failed to write localStorage key: ${key}`, err)
    }
  },

  remove(key: string): void {
    if (typeof window === 'undefined') return
    try {
      window.localStorage.removeItem(key)
    } catch {
      console.warn(`[DCC] Failed to remove localStorage key: ${key}`)
    }
  },

  clear(prefix?: string): void {
    if (typeof window === 'undefined') return
    if (!prefix) {
      window.localStorage.clear()
      return
    }
    const keysToRemove: string[] = []
    for (let i = 0; i < window.localStorage.length; i++) {
      const key = window.localStorage.key(i)
      if (key?.startsWith(prefix)) keysToRemove.push(key)
    }
    keysToRemove.forEach((k) => window.localStorage.removeItem(k))
  },
}
