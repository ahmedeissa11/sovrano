import type { RequestHandler } from 'express'
import { logger } from '../utils/logger'

/** Minimal request logger. */
export const requestLogger: RequestHandler = (req, res, next) => {
  const start = Date.now()
  res.on('finish', () => {
    logger.info(`${req.method} ${req.originalUrl} → ${res.statusCode} (${Date.now() - start}ms)`)
  })
  next()
}
