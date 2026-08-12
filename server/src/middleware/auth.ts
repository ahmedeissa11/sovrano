import type { Request, RequestHandler } from 'express'
import { getSupabase } from '../config/supabase'
import { ApiError } from '../utils/ApiError'
import { asyncHandler } from '../utils/asyncHandler'
import { logger } from '../utils/logger'

/**
 * Extracts the admin access token from EITHER:
 *   - `x-admin-token: <token>`        (custom header — survives preview proxies that
 *                                      strip the standard Authorization header)
 *   - `Authorization: Bearer <token>` (standard, used by non-proxied clients/tests)
 */
function extractToken(req: Request): string | null {
  const custom = req.headers['x-admin-token']
  if (typeof custom === 'string' && custom.trim().length > 0) return custom.trim()
  const auth = req.headers.authorization ?? ''
  if (auth.toLowerCase().startsWith('bearer ')) return auth.slice(7).trim()
  return null
}

/**
 * Validates the Supabase access token and attaches the live user to req.adminUser.
 * 401 if no/invalid token.
 */
export const authenticateUser = asyncHandler(async (req, _res, next) => {
  const token = extractToken(req)

  // Temporary diagnostics (no token values logged) — pinpoints the browser path.
  logger.info(
    `auth ${req.method} ${req.originalUrl} | authorization=${Boolean(req.headers.authorization)} x-admin-token=${Boolean(
      req.headers['x-admin-token'],
    )} tokenLen=${token?.length ?? 0}`,
  )

  if (!token) return next(ApiError.unauthorized())
  const { data, error } = await getSupabase().auth.getUser(token)
  if (error || !data.user) return next(ApiError.unauthorized())
  req.adminUser = data.user
  next()
})

/**
 * Requires app_metadata.role === 'admin'. 403 otherwise. Run AFTER authenticateUser.
 */
export const requireAdmin: RequestHandler = (req, _res, next) => {
  if (!req.adminUser) return next(ApiError.unauthorized())
  const role = (req.adminUser.app_metadata as { role?: string } | undefined)?.role
  if (role !== 'admin') return next(ApiError.forbidden())
  next()
}

/** Convenience chain: authenticated + admin. */
export const adminOnly: RequestHandler[] = [authenticateUser, requireAdmin]
