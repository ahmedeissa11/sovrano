import type { CustomerInfo, Order, OrderItem, OrderStatus } from '../types'
import type { IOrderRepository } from './types'
import { generateId } from '../utils/id'

/** In-memory order repository (dev fallback). */
export class InMemoryOrderRepository implements IOrderRepository {
  private orders: Map<string, Order> = new Map()

  async create(data: {
    items: OrderItem[]
    customer: CustomerInfo
    customerId: string | null
    subtotal: number
    total: number
    currency: string
  }): Promise<Order> {
    const ts = new Date().toISOString()
    const order: Order = {
      id: generateId('order'),
      items: data.items.map((i) => ({ ...i })),
      customer: { ...data.customer },
      customerId: data.customerId,
      subtotal: data.subtotal,
      total: data.total,
      currency: data.currency,
      status: 'pending',
      createdAt: ts,
      updatedAt: ts,
    }
    this.orders.set(order.id, order)
    return { ...order, items: order.items.map((i) => ({ ...i })) }
  }

  async findById(id: string): Promise<Order | null> {
    const found = this.orders.get(id)
    if (!found) return null
    return { ...found, items: found.items.map((i) => ({ ...i })) }
  }

  async findAll(query?: import('../types').OrderListQuery): Promise<Order[]> {
    let result = [...this.orders.values()].sort(
      (a, b) => +new Date(b.createdAt) - +new Date(a.createdAt),
    )
    if (query?.status) result = result.filter((o) => o.status === query.status)
    if (query?.paymentStatus) result = result.filter((o) => o.paymentStatus === query.paymentStatus)
    const offset = query?.offset ?? 0
    const limit = query?.limit ?? 100
    return result.slice(offset, offset + limit).map((o) => ({
      ...o,
      items: o.items.map((i) => ({ ...i })),
    }))
  }

  async updateStatus(id: string, status: OrderStatus): Promise<Order | null> {
    const found = this.orders.get(id)
    if (!found) return null
    const updated: Order = { ...found, status, updatedAt: new Date().toISOString() }
    this.orders.set(id, updated)
    return { ...updated, items: updated.items.map((i) => ({ ...i })) }
  }
}
