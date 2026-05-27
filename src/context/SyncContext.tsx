'use client'

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import type { User } from '@supabase/supabase-js'
import { supabase, SUPABASE_CONFIGURED } from '@/lib/supabase'
import { pushField, syncOnLoad } from '@/lib/sync'
import { storage } from '@/lib/storage'
import { STORAGE_KEYS } from '@/lib/constants'

// ── Types ────────────────────────────────────────────────────

export type SyncStatus = 'idle' | 'syncing' | 'synced' | 'error' | 'disabled'

export interface SyncContextValue {
  user: User | null
  isLoading: boolean
  syncStatus: SyncStatus
  lastSyncedAt: string | null
  signIn: (email: string, password: string) => Promise<string | null>
  signUp: (email: string, password: string) => Promise<string | null>
  signOut: () => Promise<void>
  triggerSync: () => Promise<void>
  isAuthOpen: boolean
  openAuth: () => void
  closeAuth: () => void
}

// ── Context ──────────────────────────────────────────────────

const SyncContext = createContext<SyncContextValue | null>(null)



// ── Provider ─────────────────────────────────────────────────

export function SyncProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [syncStatus, setSyncStatus] = useState<SyncStatus>(
    SUPABASE_CONFIGURED ? 'idle' : 'disabled'
  )
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null)
  const [isAuthOpen, setIsAuthOpen] = useState(false)
  const debounceRefs = useRef<Record<string, ReturnType<typeof setTimeout>>>({})

  // ── Auth ────────────────────────────────────────────────────

  useEffect(() => {
    if (!SUPABASE_CONFIGURED) {
      setIsLoading(false)
      return
    }

    supabase.auth.getSession().then(({ data }) => {
      setUser(data.session?.user ?? null)
      setIsLoading(false)
    })

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
    })

    return () => listener.subscription.unsubscribe()
  }, [])

  // ── Initial sync on login ───────────────────────────────────

  const triggerSync = useCallback(async () => {
    if (!user || !SUPABASE_CONFIGURED) return
    setSyncStatus('syncing')
    try {
      const result = await syncOnLoad(user.id)
      if (result.errors.length > 0) {
        setSyncStatus('error')
        console.warn('[DCC] Sync errors:', result.errors)
      } else {
        setSyncStatus('synced')
        setLastSyncedAt(new Date().toLocaleTimeString())
        if (result.pulled.length > 0) {
          // Reload the page to apply pulled data from Supabase
          window.location.reload()
        }
      }
    } catch (err) {
      setSyncStatus('error')
      console.error('[DCC] Sync failed:', err)
    }
  }, [user])

  useEffect(() => {
    if (user) triggerSync()
  }, [user, triggerSync])

  // ── Background listeners ────────────────────────────────────
  // Debounced push: 2s after any localStorage change

  const debouncedPush = useCallback(
    (field: string, data: unknown, timestamp: string) => {
      if (!user || !SUPABASE_CONFIGURED) return
      if (debounceRefs.current[field]) clearTimeout(debounceRefs.current[field])
      debounceRefs.current[field] = setTimeout(() => {
        setSyncStatus('syncing')
        pushField(user.id, field as any, data, timestamp)
          .then(() => {
            setSyncStatus('synced')
            setLastSyncedAt(new Date().toLocaleTimeString())
          })
          .catch(() => setSyncStatus('error'))
      }, 2000)
    },
    [user]
  )

  // Watch localStorage keys for changes
  useEffect(() => {
    if (!user || !SUPABASE_CONFIGURED) return

    const handler = (e: StorageEvent) => {
      if (!e.key || !e.newValue) return
      const now = new Date().toISOString()

      switch (e.key) {
        case STORAGE_KEYS.SETTINGS: {
          try {
            const parsed = JSON.parse(e.newValue)
            debouncedPush('settings', parsed, parsed.updatedAt ?? now)
          } catch { /* ignore */ }
          break
        }
        case STORAGE_KEYS.GRID_LAYOUT:
          debouncedPush('grid_layout', JSON.parse(e.newValue), now)
          break
        case STORAGE_KEYS.SCRATCHPAD:
          storage.set('dcc:scratchpad:ts', Date.now())
          debouncedPush('scratchpad', e.newValue, now)
          break
        case STORAGE_KEYS.TASKS:
          storage.set('dcc:tasks:ts', Date.now())
          debouncedPush('tasks', JSON.parse(e.newValue), now)
          break
      }
    }

    window.addEventListener('storage', handler)
    return () => window.removeEventListener('storage', handler)
  }, [user, debouncedPush])

  // ── Auth methods ─────────────────────────────────────────────

  const signIn = useCallback(async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    return error?.message ?? null
  }, [])

  const signUp = useCallback(async (email: string, password: string) => {
    const { error } = await supabase.auth.signUp({ email, password })
    return error?.message ?? null
  }, [])

  const signOut = useCallback(async () => {
    await supabase.auth.signOut()
    setSyncStatus('idle')
    setLastSyncedAt(null)
  }, [])

  const openAuth = useCallback(() => setIsAuthOpen(true), [])
  const closeAuth = useCallback(() => setIsAuthOpen(false), [])

  const value = useMemo<SyncContextValue>(
    () => ({
      user,
      isLoading,
      syncStatus,
      lastSyncedAt,
      signIn,
      signUp,
      signOut,
      triggerSync,
      isAuthOpen,
      openAuth,
      closeAuth,
    }),
    [user, isLoading, syncStatus, lastSyncedAt, signIn, signUp, signOut,
      triggerSync, isAuthOpen, openAuth, closeAuth]
  )

  return <SyncContext.Provider value={value}>{children}</SyncContext.Provider>
}

// ── Hook ─────────────────────────────────────────────────────

export function useSync(): SyncContextValue {
  const ctx = useContext(SyncContext)
  if (!ctx) throw new Error('useSync must be used within <SyncProvider>')
  return ctx
}