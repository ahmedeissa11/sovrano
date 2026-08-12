import type { RequestHandler } from 'express'
import type { OrderStatus } from '../types'
import type { Services } from '../services'
import { asyncHandler } from '../utils/asyncHandler'
import { uploadImage, removeImage } from '../services/storageService'
import { z } from 'zod'

export function createAdminControllers(services: Services) {
  const dashboard: RequestHandler = asyncHandler(async (_req, res) => {
    res.json(await services.admin.dashboard())
  })

  const listOrders: RequestHandler = asyncHandler(async (req, res) => {
    res.json(await services.admin.listOrders(parseOrderQuery(req.query as unknown as Record<string, unknown>)))
  })

  const getOrder: RequestHandler = asyncHandler(async (req, res) => {
    res.json(await services.admin.getOrder(req.params.id))
  })

  const updateOrderStatus: RequestHandler = asyncHandler(async (req, res) => {
    res.json(await services.order.updateStatus(req.params.id, req.body.status))
  })

  const listCustomers: RequestHandler = asyncHandler(async (req, res) => {
    const search = typeof req.query.search === 'string' ? req.query.search : undefined
    res.json(await services.admin.listCustomers({ search }))
  })

  const getCustomer: RequestHandler = asyncHandler(async (req, res) => {
    res.json(await services.admin.getCustomer(req.params.id))
  })

  const uploadProductImage: RequestHandler = asyncHandler(async (req, res) => {
    const parsed = z
      .object({ image: z.string().min(1) })
      .parse(req.body)
    const url = await uploadImage(parsed.image)
    res.status(201).json({ url })
  })

  const removeProductImage: RequestHandler = asyncHandler(async (req, res) => {
    const parsed = z
      .object({ url: z.string().url() })
      .parse(req.body)
    await removeImage(parsed.url)
    res.status(204).send()
  })

  return {
    dashboard,
    listOrders,
    getOrder,
    updateOrderStatus,
    listCustomers,
    getCustomer,
    uploadProductImage,
    removeProductImage,
  }
}

function parseOrderQuery(q: Record<string, unknown>) {
  const out: { status?: OrderStatus; paymentStatus?: string; limit?: number } = {}
  if (typeof q.status === 'string') out.status = q.status as OrderStatus
  if (typeof q.paymentStatus === 'string') out.paymentStatus = q.paymentStatus
  if (typeof q.limit === 'string') out.limit = Number(q.limit)
  return out
}
