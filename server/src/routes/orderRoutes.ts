import { Router, type RequestHandler } from 'express'
import type { OrderService } from '../services/orderService'
import { createOrderControllers } from '../controllers/orderController'
import { validate } from '../middleware/validate'
import { createOrderSchema, idParamSchema, updateOrderStatusSchema } from '../validation/schemas'

export function createOrderRoutes(
  service: OrderService,
  adminGuard?: RequestHandler[],
): Router {
  const router = Router()
  const c = createOrderControllers(service)
  const admin = adminGuard ?? []

  // Order creation is currently frontend-testable; status changes are admin-only.
  router.post('/', validate({ body: createOrderSchema }), c.create)
  router.get('/:id', validate({ params: idParamSchema }), c.getById)
  router.patch(
    '/:id/status',
    ...admin,
    validate({ params: idParamSchema, body: updateOrderStatusSchema }),
    c.updateStatus,
  )

  return router
}
