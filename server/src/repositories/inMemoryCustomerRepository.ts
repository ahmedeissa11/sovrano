import type { Customer, CustomerInfo } from '../types'
import type { ICustomerRepository } from './types'
import { generateId } from '../utils/id'

/** In-memory customer repository (dev fallback). */
export class InMemoryCustomerRepository implements ICustomerRepository {
  private customers: Map<string, Customer> = new Map()
  private byEmail: Map<string, string> = new Map()

  async upsertByCustomerInfo(info: CustomerInfo): Promise<Customer> {
    const email = info.email.trim().toLowerCase()
    const existingId = this.byEmail.get(email)
    if (existingId) {
      const existing = this.customers.get(existingId)!
      const updated: Customer = {
        ...existing,
        fullName: info.fullName,
        phone: info.phone,
        address: info.address,
        city: info.city,
        updatedAt: new Date().toISOString(),
      }
      this.customers.set(existingId, updated)
      return { ...updated, orderIds: [...updated.orderIds] }
    }

    const ts = new Date().toISOString()
    const customer: Customer = {
      id: generateId('cust'),
      fullName: info.fullName,
      phone: info.phone,
      email,
      address: info.address,
      city: info.city,
      orderIds: [],
      createdAt: ts,
      updatedAt: ts,
    }
    this.customers.set(customer.id, customer)
    this.byEmail.set(email, customer.id)
    return { ...customer, orderIds: [] }
  }

  async findById(id: string): Promise<Customer | null> {
    const found = this.customers.get(id)
    return found ? { ...found, orderIds: [...found.orderIds] } : null
  }

  async findAll(query?: import('../types').CustomerListQuery): Promise<Customer[]> {
    let result = [...this.customers.values()].sort(
      (a, b) => +new Date(b.createdAt) - +new Date(a.createdAt),
    )
    const search = query?.search?.trim().toLowerCase()
    if (search) {
      result = result.filter(
        (c) =>
          c.fullName.toLowerCase().includes(search) ||
          c.email.toLowerCase().includes(search) ||
          c.phone.includes(search),
      )
    }
    const offset = query?.offset ?? 0
    const limit = query?.limit ?? 100
    return result.slice(offset, offset + limit).map((c) => ({ ...c, orderIds: [...c.orderIds] }))
  }

  async addOrder(id: string, orderId: string): Promise<void> {
    const found = this.customers.get(id)
    if (!found) return
    found.orderIds.push(orderId)
    found.updatedAt = new Date().toISOString()
  }
}
