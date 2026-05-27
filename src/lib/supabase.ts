import { createClient, type SupabaseClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? ''
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? ''

export const SUPABASE_CONFIGURED = Boolean(supabaseUrl && supabaseAnonKey)

// Lazy singleton — only created when env vars are present
// Prevents build crash when .env.local is not configured
let _client: SupabaseClient | null = null

export function getSupabaseClient(): SupabaseClient | null {
  if (!SUPABASE_CONFIGURED) return null
  if (!_client) {
    _client = createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        storageKey: 'dcc:supabase:session',
        autoRefreshToken: true,
        detectSessionInUrl: false,
      },
    })
  }
  return _client
}

// Keep this export for convenience — will be null if not configured
export const supabase = SUPABASE_CONFIGURED
  ? getSupabaseClient()!
  : null as unknown as SupabaseClient

export type SupabaseUserData = {
  user_id: string
  settings: object | null
  grid_layout: object | null
  scratchpad: string | null
  tasks: object | null
  settings_updated_at: string | null
  layout_updated_at: string | null
  scratchpad_updated_at: string | null
  tasks_updated_at: string | null
  updated_at: string
}