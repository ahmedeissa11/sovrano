import dotenv from 'dotenv'

// Ensure env is loaded (idempotent — env.ts also calls this).
dotenv.config()

import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import ws from 'ws'

const SUPABASE_URL = process.env.SUPABASE_URL ?? ''
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY ?? ''

/**
 * Whether a Supabase project is configured. The repository factory uses this to
 * decide between the real (Supabase) and the dev-fallback (in-memory) backends.
 */
export const isSupabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_SERVICE_ROLE_KEY)

let client: SupabaseClient | null = null

/**
 * Returns the server-side Supabase client authenticated with the SERVICE ROLE
 * key. The service role bypasses RLS and must NEVER be shipped to the browser.
 */
export function getSupabase(): SupabaseClient {
  if (!isSupabaseConfigured) {
    throw new Error(
      'Supabase is not configured. Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in server/.env',
    )
  }
  if (!client) {
    client = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
      auth: { persistSession: false, autoRefreshToken: false },
      realtime: {
        transport: ws as unknown as never,
      },
    })
  }
  return client
}

/**
 * Lightweight connectivity probe. Returns 'ok' on success, throws otherwise.
 * Used by the health endpoint and startup logging.
 */
export async function pingDatabase(): Promise<void> {
  const sb = getSupabase()
  const { error } = await sb.from('products').select('id').limit(1)
  if (error) throw new Error(`Database unreachable: ${error.message}`)
}
