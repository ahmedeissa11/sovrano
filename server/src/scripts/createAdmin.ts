/**
 * Bootstraps the SOVRANO admin user in Supabase Auth.
 *
 *   npm run admin:create
 *
 * Reads ADMIN_EMAIL from server/.env. If ADMIN_PASSWORD is unset, a strong one
 * is generated and appended to server/.env (so you can log in; change it later).
 * The user is created (or promoted) with app_metadata.role = 'admin', which the
 * backend checks server-side via auth.getUser — the frontend can never spoof it.
 *
 * No credentials are printed.
 */
import dotenv from 'dotenv'
import fs from 'node:fs'
import path from 'node:path'
import { randomBytes } from 'node:crypto'

dotenv.config()

import { getSupabase, isSupabaseConfigured } from '../config/supabase'

function generatePassword(): string {
  // 24 url-safe chars
  return randomBytes(18).toString('base64url')
}

function ensurePasswordInEnv(): string {
  const existing = process.env.ADMIN_PASSWORD
  if (existing && existing.length >= 8) return existing
  const generated = generatePassword()
  const envPath = path.resolve(process.cwd(), '.env')
  try {
    fs.appendFileSync(envPath, `\nADMIN_PASSWORD=${generated}\n`)
    process.env.ADMIN_PASSWORD = generated
  } catch {
    /* ignore write failures */
  }
  return generated
}

async function main() {
  if (!isSupabaseConfigured) {
    console.error('✗ Supabase not configured.')
    process.exit(1)
  }
  const email = (process.env.ADMIN_EMAIL ?? '').trim().toLowerCase()
  if (!email) {
    console.error('✗ Set ADMIN_EMAIL in server/.env')
    process.exit(1)
  }
  const password = ensurePasswordInEnv()

  const sb = getSupabase()

  // Look for an existing user with this email.
  const { data: list } = await sb.auth.admin.listUsers()
  const found = (list?.users ?? []).find((u) => (u.email ?? '').toLowerCase() === email)

  if (found) {
    const { error } = await sb.auth.admin.updateUserById(found.id, {
      password,
      email_confirm: true,
      app_metadata: { role: 'admin' },
    })
    if (error) {
      console.error('✗ Promote failed:', error.message)
      process.exit(1)
    }
    console.log(`✓ Existing user promoted to admin: ${email}`)
  } else {
    const { data, error } = await sb.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      app_metadata: { role: 'admin' },
    })
    if (error) {
      console.error('✗ Create failed:', error.message)
      process.exit(1)
    }
    console.log(`✓ Admin created: ${email} (id: ${data.user?.id})`)
  }

  // Verify the credentials work via a server-side password grant.
  const url = process.env.SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  const res = await fetch(`${url}/auth/v1/token?grant_type=password`, {
    method: 'POST',
    headers: {
      apikey: key as string,
      Authorization: `Bearer ${key}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ email, password }),
  })
  if (!res.ok) {
    console.error(`✗ Login verification failed (${res.status}).`)
    process.exit(1)
  }
  console.log('✓ Login verified (credentials accepted by Supabase Auth).')
  console.log('  The admin password is stored in server/.env (ADMIN_PASSWORD). Change it after first sign-in.')
}

main()
  .then(() => process.exit(0))
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
