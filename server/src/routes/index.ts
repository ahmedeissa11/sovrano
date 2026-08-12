import { Router, type RequestHandler } from 'express'
import type { Services } from '../services'
import { dbBackend } from '../config/env'
import { adminOnly } from '../middleware/auth'
import { createAdminRoutes } from './adminRoutes'
import { createProductRoutes } from './productRoutes'
import { createCategoryRoutes } from './categoryRoutes'
import { createOrderRoutes } from './orderRoutes'
import { createCustomerRoutes } from './customerRoutes'

const health: RequestHandler = (_req, res) => {
  res.json({
    status: 'ok',
    service: 'sovrano-api',
    db: dbBackend,
    time: new Date().toISOString(),
  })
}

/** Builds the versioned API router (mounted at /api in app.ts). */
export function createApiRouter(services: Services): Router {
  const router = Router()

  router.get('/health', health)
  router.use('/products', createProductRoutes(services.product, adminOnly as RequestHandler[]))
  router.use('/categories', createCategoryRoutes(services.category))
  router.use('/orders', createOrderRoutes(services.order, adminOnly as RequestHandler[]))
  router.use('/customers', createCustomerRoutes(services.customer))
  router.use('/admin', createAdminRoutes(services))

  return router
}
