import type { ErrorRequestHandler, RequestHandler } from 'express'
import { env } from '../config/env'
import { logger } from '../utils/logger'
import { ApiError } from '../utils/ApiError'

/** Centralized error handler. Never leaks internal stack traces to clients. */
export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err instanceof ApiError) {
    return res.status(err.statusCode).json({
      error: {
        code: err.code,
        message: err.message,
        ...(err.details ? { details: err.details } : {}),
      },
    })
  }

  // Unexpected errors — log full detail server-side, return a generic message.
  logger.error('Unhandled error', err)
  return res.status(500).json({
    error: {
      code: 'INTERNAL_ERROR',
      message: env.isProd ? 'Something went wrong.' : (err as Error)?.message ?? 'Internal server error',
    },
  })
}

/** 404 for any unmatched API route (mounted under the API prefix). */
export const notFoundHandler: RequestHandler = (_req, res) => {
  res.status(404).json({
    error: {
      code: 'NOT_FOUND',
      message: 'The requested resource was not found.',
    },
  })
}
