import type { CreateOrderInput, Order, OrderItem, OrderStatus, Product } from '../types'
import { ORDER_STATUSES } from '../types'
import type { ICustomerRepository, IOrderRepository, IProductRepository } from '../repositories/types'
import { ApiError } from '../utils/ApiError'

const CURRENCY = 'USD'

export class OrderService {
  constructor(
    private products: IProductRepository,
    private orders: IOrderRepository,
    private customers: ICustomerRepository,
  ) {}

  async create(input: CreateOrderInput): Promise<Order> {
    if (!input.items || input.items.length === 0) {
      throw ApiError.badRequest('An order must contain at least one item.')
    }

    // Resolve every line against the catalogue and snapshot pricing.
    const items: OrderItem[] = []
    const missing: string[] = []
    const insufficient: { productId: string; requested: number; available: number }[] = []

    for (const line of input.items) {
      const qty = Math.trunc(line.quantity)
      if (!Number.isFinite(qty) || qty < 1) {
        throw ApiError.badRequest(`Invalid quantity for product '${line.productId}'.`)
      }
      const product: Product | null = await this.products.findById(line.productId)
      if (!product) {
        missing.push(line.productId)
        continue
      }
      if (product.stock < qty) {
        insufficient.push({ productId: product.id, requested: qty, available: product.stock })
      }
      const unitPrice = product.price
      items.push({
        productId: product.id,
        name: product.name,
        unitPrice,
        quantity: qty,
        lineTotal: unitPrice * qty,
      })
    }

    if (missing.length > 0) {
      throw ApiError.notFound(`Some products were not found: ${missing.join(', ')}`)
    }
    if (insufficient.length > 0) {
      throw ApiError.unprocessable('Insufficient stock for one or more items.', insufficient)
    }

    const subtotal = items.reduce((sum, i) => sum + i.lineTotal, 0)
    // Shipping is complimentary; taxes are computed later. Total = subtotal.
    const total = subtotal

    const customer = await this.customers.upsertByCustomerInfo(input.customer)

    const order = await this.orders.create({
      items,
      customer: {
        fullName: input.customer.fullName,
        phone: input.customer.phone,
        email: input.customer.email,
        address: input.customer.address,
        city: input.customer.city,
      },
      customerId: customer.id,
      subtotal,
      total,
      currency: CURRENCY,
    })

    await this.customers.addOrder(customer.id, order.id)
    return order
  }

  async getById(id: string): Promise<Order> {
    const order = await this.orders.findById(id)
    if (!order) throw ApiError.notFound(`Order '${id}' was not found.`)
    return order
  }

  async updateStatus(id: string, status: OrderStatus): Promise<Order> {
    if (!ORDER_STATUSES.includes(status)) {
      throw ApiError.badRequest(`Invalid order status '${status}'.`)
    }
    const order = await this.orders.updateStatus(id, status)
    if (!order) throw ApiError.notFound(`Order '${id}' was not found.`)
    return order
  }
}
