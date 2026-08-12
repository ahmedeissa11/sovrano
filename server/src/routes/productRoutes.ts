import { Router, type RequestHandler } from 'express'
import type { ProductService } from '../services/productService'
import { createProductControllers } from '../controllers/productController'
import { validate } from '../middleware/validate'
import {
  createProductSchema,
  idParamSchema,
  productQuerySchema,
  updateProductSchema,
} from '../validation/schemas'

export function createProductRoutes(service: ProductService, adminGuard?: RequestHandler[]): Router {
  const router = Router()
  const c = createProductControllers(service)
  const admin = adminGuard ?? []

  // Public reads
  router.get('/', validate({ query: productQuerySchema }), c.list)
  router.get('/featured', c.featured)
  router.get('/:id', validate({ params: idParamSchema }), c.getById)

  // Admin-only writes
  router.post('/', ...admin, validate({ body: createProductSchema }), c.create)
  router.put('/:id', ...admin, validate({ params: idParamSchema, body: updateProductSchema }), c.update)
  router.delete('/:id', ...admin, validate({ params: idParamSchema }), c.remove)

  return router
}
