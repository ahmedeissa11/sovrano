import { createApp } from './app'
import { env } from './config/env'
import { isSupabaseConfigured } from './config/supabase'
import { ensureBucket } from './services/storageService'
import { logger } from './utils/logger'

const app = createApp()

const server = app.listen(env.port, '0.0.0.0', () => {
  logger.info(`SOVRANO API listening on http://0.0.0.0:${env.port} (${env.nodeEnv})`)
  // Ensure the product-images storage bucket exists (Supabase only).
  if (isSupabaseConfigured) {
    ensureBucket().catch((e) => logger.warn(`Storage bucket setup skipped: ${(e as Error).message}`))
  }
})

function shutdown(signal: string) {
  logger.info(`${signal} received — shutting down gracefully`)
  server.close(() => process.exit(0))
}

process.on('SIGTERM', () => shutdown('SIGTERM'))
process.on('SIGINT', () => shutdown('SIGINT'))

export { app, server }
