/**
 * Thin fetch wrapper for the SOVRANO API.
 * Uses relative /api URLs — proxied by Vite to the backend.
 */
const API_BASE = (import.meta.env.VITE_API_URL ?? '/api').replace(/\/$/, '')

export async function apiGet<T>(path: string, options?: { timeoutMs?: number }): Promise<T> {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), options?.timeoutMs ?? 6000)
  try {
    const res = await fetch(`${API_BASE}${path}`, {
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    })
    if (!res.ok) {
      let body: { error?: { message?: string } } | undefined
      try { body = await res.json() } catch { body = undefined }
      throw new Error(body?.error?.message ?? `Request failed (${res.status})`)
    }
    return (await res.json()) as T
  } finally {
    clearTimeout(timer)
  }
}
