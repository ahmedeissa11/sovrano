import { Router } from 'express'
import { z } from 'zod'
import type { CategoryService } from '../services/categoryService'
import { createCategoryControllers } from '../controllers/categoryController'
import { validate } from '../middleware/validate'
import { categoryParamSchema, subcategorySchema } from '../validation/schemas'

const productsByCategoryQuery = z.object({ subcategory: subcategorySchema.optional() })

export function createCategoryRoutes(service: CategoryService): Router {
  const router = Router()
  const c = createCategoryControllers(service)

  router.get('/', c.list)
  router.get(
    '/:category/products',
    validate({ params: categoryParamSchema, query: productsByCategoryQuery }),
    c.productsByCategory,
  )

  return router
}
