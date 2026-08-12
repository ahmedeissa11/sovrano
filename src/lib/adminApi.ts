import { supabase } from './supabaseClient'

const BASE = (import.meta.env.VITE_API_URL ?? '/api').replace(/\/$/, '')

/** Current access token from the Supabase session (may be missing/stale right
 *  after a page load, before the session has finished restoring). */
async function getAccessToken(): Promise<string | null> {
  if (!supabase) return null
  const { data } = await supabase.auth.getSession()
  return data.session?.access_token ?? null
}

async function doFetch(
  method: string,
  path: string,
  body: unknown | undefined,
  token: string | null,
): Promise<Response> {
  const headers: Record<string, string> = {
    ...(body ? { 'Content-Type': 'application/json' } : {}),
    ...(token
      ? {
          Authorization: `Bearer ${token}`,
          // Custom header survives preview proxies that strip Authorization.
          'x-admin-token': token,
        }
      : {}),
  }
  return fetch(`${BASE}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  })
}

async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
  let res = await doFetch(method, path, body, await getAccessToken())

  // 401 → the session token may be missing (still restoring on page load) or
  // expired. Refresh the session ONCE and retry. The backend still validates the
  // token server-side; we never bypass auth or expose the service role.
  if (res.status === 401 && supabase) {
    const { data } = await supabase.auth.refreshSession()
    const fresh = data.session?.access_token ?? null
    if (fresh) {
      res = await doFetch(method, path, body, fresh)
    }
  }

  const text = await res.text()
  const data = text ? JSON.parse(text) : null
  if (!res.ok) {
    const errObj = data?.error as { message?: string; details?: { path?: string; message?: string }[] } | undefined
    let message = errObj?.message || `Request failed (${res.status})`
    // Surface the backend's per-field validation details so the user can see
    // exactly which field failed (instead of an opaque "fields are invalid").
    if (Array.isArray(errObj?.details) && errObj.details.length > 0) {
      const detailStr = errObj.details
        .map((d) => `${d.path || 'field'} — ${d.message}`)
        .join('; ')
      message = `${message} (${detailStr})`
    }
    const err = new Error(message) as Error & { status: number }
    err.status = res.status
    throw err
  }
  return data as T
}

export const adminApi = {
  get: <T>(p: string) => request<T>('GET', p),
  post: <T>(p: string, body?: unknown) => request<T>('POST', p, body),
  put: <T>(p: string, body?: unknown) => request<T>('PUT', p, body),
  patch: <T>(p: string, body?: unknown) => request<T>('PATCH', p, body),
  del: <T>(p: string, body?: unknown) => request<T>('DELETE', p, body),
}
