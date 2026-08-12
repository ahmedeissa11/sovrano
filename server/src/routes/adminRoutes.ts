import { Router } from 'express'
import { z } from 'zod'
import type { Services } from '../services'
import { createAdminControllers } from '../controllers/adminController'
import { adminOnly } from '../middleware/auth'
import { validate } from '../middleware/validate'
import { idParamSchema, updateOrderStatusSchema } from '../validation/schemas'

const imageUploadSchema = z.object({ image: z.string().min(1) })
const imageRemoveSchema = z.object({ url: z.string().url() })

export function createAdminRoutes(services: Services): Router {
  const router = Router()
  const c = createAdminControllers(services)

  // Every admin route requires an authenticated admin.
  router.use(adminOnly)

  router.get('/dashboard', c.dashboard)

  router.get('/orders', c.listOrders)
  router.get('/orders/:id', validate({ params: idParamSchema }), c.getOrder)
  router.patch(
    '/orders/:id/status',
    validate({ params: idParamSchema, body: updateOrderStatusSchema }),
    c.updateOrderStatus,
  )

  router.get('/customers', c.listCustomers)
  router.get('/customers/:id', validate({ params: idParamSchema }), c.getCustomer)

  router.post('/images', validate({ body: imageUploadSchema }), c.uploadProductImage)
  router.delete('/images', validate({ body: imageRemoveSchema }), c.removeProductImage)

  return router
}
