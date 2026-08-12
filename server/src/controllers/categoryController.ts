import type { RequestHandler } from 'express'
import type { CategoryService } from '../services/categoryService'
import { asyncHandler } from '../utils/asyncHandler'

export function createCategoryControllers(service: CategoryService) {
  const list: RequestHandler = asyncHandler(async (_req, res) => {
    const categories = await service.list()
    res.json(categories)
  })

  const productsByCategory: RequestHandler = asyncHandler(async (req, res) => {
    const subcategory = req.query.subcategory ? (req.query.subcategory as string) : undefined
    const products = await service.productsByCategory(
      req.params.category as never,
      subcategory as never,
    )
    res.json(products)
  })

  return { list, productsByCategory }
}
