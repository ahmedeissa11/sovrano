import type { RequestHandler } from 'express'
import type { OrderService } from '../services/orderService'
import { asyncHandler } from '../utils/asyncHandler'

export function createOrderControllers(service: OrderService) {
  const create: RequestHandler = asyncHandler(async (req, res) => {
    const order = await service.create(req.body)
    res.status(201).json(order)
  })

  const getById: RequestHandler = asyncHandler(async (req, res) => {
    const order = await service.getById(req.params.id)
    res.json(order)
  })

  const updateStatus: RequestHandler = asyncHandler(async (req, res) => {
    const order = await service.updateStatus(req.params.id, req.body.status)
    res.json(order)
  })

  return { create, getById, updateStatus }
}
