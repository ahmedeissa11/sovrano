import type { CustomerListQuery, Order, OrderListQuery, Product } from '../types'
import type { Repositories } from '../repositories/types'
import { ApiError } from '../utils/ApiError'

const LOW_STOCK_THRESHOLD = 3

export interface DashboardData {
  totals: {
    products: number
    orders: number
    pendingOrders: number
    customers: number
  }
  lowStockProducts: Product[]
  recentOrders: Order[]
  statusSummary: { status: string; count: number }[]
}

/** Admin read/aggregation logic — uses the same repositories as the storefront. */
export class AdminService {
  constructor(private repos: Repositories) {}

  async dashboard(): Promise<DashboardData> {
    const [products, orders, customers] = await Promise.all([
      this.repos.products.findAll(),
      this.repos.orders.findAll({ limit: 200 }),
      this.repos.customers.findAll({ limit: 200 }),
    ])

    const statusSummary = Object.entries(
      orders.reduce<Record<string, number>>((acc, o) => {
        acc[o.status] = (acc[o.status] ?? 0) + 1
        return acc
      }, {}),
    ).map(([status, count]) => ({ status, count }))

    return {
      totals: {
        products: products.length,
        orders: orders.length,
        pendingOrders: orders.filter((o) => o.status === 'pending').length,
        customers: customers.length,
      },
      lowStockProducts: products
        .filter((p) => p.stock <= LOW_STOCK_THRESHOLD)
        .sort((a, b) => a.stock - b.stock)
        .slice(0, 8),
      recentOrders: orders.slice(0, 6),
      statusSummary,
    }
  }

  async listOrders(query?: OrderListQuery): Promise<Order[]> {
    return this.repos.orders.findAll(query)
  }

  async getOrder(id: string): Promise<Order> {
    const order = await this.repos.orders.findById(id)
    if (!order) throw ApiError.notFound(`Order '${id}' was not found.`)
    return order
  }

  async listCustomers(query?: CustomerListQuery): Promise<import('../types').Customer[]> {
    return this.repos.customers.findAll(query)
  }

  async getCustomer(id: string): Promise<{ customer: import('../types').Customer; orders: Order[] }> {
    const customer = await this.repos.customers.findById(id)
    if (!customer) throw ApiError.notFound(`Customer '${id}' was not found.`)
    const all = await this.repos.orders.findAll({ limit: 200 })
    const orders = all.filter((o) => o.customerId === id)
    return { customer, orders }
  }
}
