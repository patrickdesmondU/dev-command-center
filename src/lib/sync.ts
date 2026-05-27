import { supabase } from '@/lib/supabase'
import { storage } from '@/lib/storage'
import { STORAGE_KEYS } from '@/lib/constants'

// ── Types ────────────────────────────────────────────────────

export type SyncField = 'settings' | 'grid_layout' | 'scratchpad' | 'tasks'

interface SyncResult {
  pulled: SyncField[]   // fields where Supabase was newer → applied locally
  pushed: SyncField[]   // fields where local was newer → pushed to Supabase
  errors: string[]
}

// ── Helpers ──────────────────────────────────────────────────

function localTimestamp(field: SyncField): Date {
  switch (field) {
    case 'settings': {
      const s = storage.get<{ updatedAt?: string }>(STORAGE_KEYS.SETTINGS, {})
      return s.updatedAt ? new Date(s.updatedAt) : new Date(0)
    }
    case 'grid_layout': {
      // Grid layout doesn't have its own timestamp — use settings as proxy
      const s = storage.get<{ updatedAt?: string }>(STORAGE_KEYS.SETTINGS, {})
      return s.updatedAt ? new Date(s.updatedAt) : new Date(0)
    }
    case 'scratchpad':
      // Scratchpad is plain text — we track its ts separately
      return new Date(storage.get<number>('dcc:scratchpad:ts', 0))
    case 'tasks':
      return new Date(storage.get<number>('dcc:tasks:ts', 0))
  }
}

function localData(field: SyncField): unknown {
  switch (field) {
    case 'settings':    return storage.get(STORAGE_KEYS.SETTINGS, null)
    case 'grid_layout': return storage.get(STORAGE_KEYS.GRID_LAYOUT, null)
    case 'scratchpad':  return storage.get(STORAGE_KEYS.SCRATCHPAD, '')
    case 'tasks':       return storage.get(STORAGE_KEYS.TASKS, null)
  }
}

function applyLocal(field: SyncField, data: unknown): void {
  switch (field) {
    case 'settings':    storage.set(STORAGE_KEYS.SETTINGS, data); break
    case 'grid_layout': storage.set(STORAGE_KEYS.GRID_LAYOUT, data); break
    case 'scratchpad':  storage.set(STORAGE_KEYS.SCRATCHPAD, data); break
    case 'tasks':       storage.set(STORAGE_KEYS.TASKS, data); break
  }
}

// ── Core sync function ───────────────────────────────────────

/**
 * Full sync on extension load.
 * For each field, compare local vs Supabase timestamp.
 * Apply whichever is newer (Last-Write-Wins).
 */
export async function syncOnLoad(userId: string): Promise<SyncResult> {
  const result: SyncResult = { pulled: [], pushed: [], errors: [] }

  const { data: remote, error } = await supabase
    .from('user_data')
    .select('*')
    .eq('user_id', userId)
    .single()

  if (error && error.code !== 'PGRST116') {
    // PGRST116 = no rows found (first time) — that's fine
    result.errors.push(`Fetch failed: ${error.message}`)
    return result
  }

  const fields: SyncField[] = ['settings', 'grid_layout', 'scratchpad', 'tasks']
  const pushPayload: Record<string, unknown> = { user_id: userId }

  for (const field of fields) {
    const tsKey = `${field === 'grid_layout' ? 'layout' : field}_updated_at` as keyof typeof remote
    const remoteTs = remote?.[tsKey] ? new Date(remote[tsKey] as string) : new Date(0)
    const localTs = localTimestamp(field)
    const remoteData = remote?.[field === 'grid_layout' ? 'grid_layout' : field as keyof typeof remote]

    if (remoteTs > localTs && remoteData !== null && remoteData !== undefined) {
      // Supabase is newer → pull down
      applyLocal(field, remoteData)
      result.pulled.push(field)
    } else if (localTs > remoteTs) {
      // Local is newer → push up
      const tsFieldKey = field === 'grid_layout' ? 'layout_updated_at' : `${field}_updated_at`
      pushPayload[field] = localData(field)
      pushPayload[tsFieldKey] = localTs.toISOString()
      result.pushed.push(field)
    }
    // Equal timestamps → no action needed
  }

  // Push any locally-newer fields to Supabase
  if (result.pushed.length > 0) {
    const { error: upsertErr } = await supabase
      .from('user_data')
      .upsert(pushPayload, { onConflict: 'user_id' })
    if (upsertErr) result.errors.push(`Push failed: ${upsertErr.message}`)
  }

  return result
}

/**
 * Push a single field to Supabase immediately.
 * Called by background listeners after local state changes.
 */
export async function pushField(
  userId: string,
  field: SyncField,
  data: unknown,
  timestamp: string
): Promise<void> {
  const tsKey = field === 'grid_layout' ? 'layout_updated_at' : `${field}_updated_at`
  const { error } = await supabase
    .from('user_data')
    .upsert(
      { user_id: userId, [field]: data, [tsKey]: timestamp },
      { onConflict: 'user_id' }
    )
  if (error) {
    console.warn(`[DCC] Sync push failed for ${field}:`, error.message)
  }
}