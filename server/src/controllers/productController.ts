import type { RequestHandler } from 'express'
import type { ProductService } from '../services/productService'
import { asyncHandler } from '../utils/asyncHandler'

export function createProductControllers(service: ProductService) {
  const list: RequestHandler = asyncHandler(async (req, res) => {
    const products = await service.getAll(req.query as never)
    res.json(products)
  })

  const featured: RequestHandler = asyncHandler(async (req, res) => {
    const limit = req.query.limit ? Number(req.query.limit) : undefined
    const products = await service.getFeatured(limit)
    res.json(products)
  })

  const getById: RequestHandler = asyncHandler(async (req, res) => {
    const product = await service.getById(req.params.id)
    res.json(product)
  })

  const create: RequestHandler = asyncHandler(async (req, res) => {
    const product = await service.create(req.body)
    res.status(201).json(product)
  })

  const update: RequestHandler = asyncHandler(async (req, res) => {
    const product = await service.update(req.params.id, req.body)
    res.json(product)
  })

  const remove: RequestHandler = asyncHandler(async (req, res) => {
    await service.remove(req.params.id)
    res.status(204).send()
  })

  return { list, featured, getById, create, update, remove }
}
