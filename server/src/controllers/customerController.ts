import type { RequestHandler } from 'express'
import type { CustomerService } from '../services/customerService'
import { asyncHandler } from '../utils/asyncHandler'

export function createCustomerControllers(service: CustomerService) {
  const getById: RequestHandler = asyncHandler(async (req, res) => {
    const customer = await service.getById(req.params.id)
    res.json(customer)
  })

  return { getById }
}
