import { Router } from 'express'
import type { CustomerService } from '../services/customerService'
import { createCustomerControllers } from '../controllers/customerController'
import { validate } from '../middleware/validate'
import { idParamSchema } from '../validation/schemas'

export function createCustomerRoutes(service: CustomerService): Router {
  const router = Router()
  const c = createCustomerControllers(service)

  router.get('/:id', validate({ params: idParamSchema }), c.getById)

  return router
}
