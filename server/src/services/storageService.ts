import { getSupabase } from '../config/supabase'

/**
 * Product image storage via Supabase Storage. All operations use the
 * server-side service role; the browser never receives storage credentials.
 */
const BUCKET = 'product-images'
const MAX_BYTES = 6 * 1024 * 1024 // 6 MB
const ALLOWED: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/jpg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/avif': 'avif',
  'image/gif': 'gif',
}

/** Creates the public bucket if it doesn't already exist. */
export async function ensureBucket(): Promise<void> {
  const sb = getSupabase()
  const { error } = await sb.storage.createBucket(BUCKET, { public: true })
  if (error && !/already exists/i.test(error.message)) {
    throw new Error(`create bucket: ${error.message}`)
  }
}

/** Uploads a base64 data URL and returns its public URL. */
export async function uploadImage(dataUrl: string): Promise<string> {
  const match = /^data:(image\/[a-z+.-]+);base64,(.+)$/i.exec(dataUrl)
  if (!match) throw new Error('Invalid image data (expected a data URL).')
  const mime = match[1].toLowerCase()
  const ext = ALLOWED[mime]
  if (!ext) throw new Error(`Unsupported image type: ${mime}`)

  const buf = Buffer.from(match[2], 'base64')
  if (buf.byteLength > MAX_BYTES) throw new Error('Image too large (max 6 MB).')

  const sb = getSupabase()
  const path = `${Date.now()}-${Math.random().toString(36).slice(2, 10)}.${ext}`
  const { error } = await sb.storage.from(BUCKET).upload(path, buf, {
    contentType: mime,
    upsert: false,
    cacheControl: '3600',
  })
  if (error) throw new Error(`Upload failed: ${error.message}`)
  return sb.storage.from(BUCKET).getPublicUrl(path).data.publicUrl
}

/** Deletes an image by its public URL. No-ops for non-storage URLs. */
export async function removeImage(publicUrl: string): Promise<void> {
  const path = extractObjectPath(publicUrl)
  if (!path) return
  const sb = getSupabase()
  const { error } = await sb.storage.from(BUCKET).remove([path])
  if (error) throw new Error(`Remove failed: ${error.message}`)
}

function extractObjectPath(publicUrl: string): string | null {
  // https://<project>.supabase.co/storage/v1/object/public/product-images/<path>
  const marker = `/product-images/`
  const idx = publicUrl.indexOf(marker)
  if (idx === -1) return null
  return decodeURIComponent(publicUrl.slice(idx + marker.length))
}
