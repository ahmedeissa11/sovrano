import express from 'express'
import cors from 'cors'
import { env } from './config/env'
import { createRepositories } from './repositories'
import { createServices } from './services'
import { createApiRouter } from './routes'
import { requestLogger } from './middleware/requestLogger'
import { errorHandler, notFoundHandler } from './middleware/error'

/** Builds the configured Express application. */
export function createApp() {
  const app = express()
  app.disable('x-powered-by')

  app.use(requestLogger)
  app.use(
    cors({
      // Empty list = allow any origin (development). Restrict in production via CORS_ORIGIN.
      origin: env.corsOrigins.length ? env.corsOrigins : true,
    }),
  )
  app.use(express.json({ limit: '1mb' }))
  app.use(express.urlencoded({ extended: true }))

  // Composition root: repositories → services → routes
  const repos = createRepositories()
  const services = createServices(repos)
  app.use('/api', createApiRouter(services))

  app.get('/', (_req, res) => {
    res.json({ name: 'sovrano-api', docs: '/api', health: '/api/health' })
  })

  // Unmatched API routes → JSON 404 (before the generic error handler)
  app.use('/api', notFoundHandler)
  app.use(errorHandler)

  return app
}
