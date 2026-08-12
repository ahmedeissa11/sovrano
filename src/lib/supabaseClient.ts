import { createClient, type SupabaseClient } from '@supabase/supabase-js'

/**
 * Frontend Supabase client — uses ONLY the public anon key (safe for the
 * browser; protected by RLS). The service role key is NEVER present here.
 * Used exclusively for admin authentication (signInWithPassword / session).
 */
const url = import.meta.env.VITE_SUPABASE_URL
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

export const isSupabaseConfigured = Boolean(url && anonKey)

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(url as string, anonKey as string, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
    })
  : null
