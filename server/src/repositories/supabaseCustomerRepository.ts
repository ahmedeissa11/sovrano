import type { Customer, CustomerInfo } from '../types'
import type { ICustomerRepository } from './types'
import { getSupabase } from '../config/supabase'

interface CustomerRow {
  id: string
  name: string
  phone: string
  email: string
  address: string
  city: string
  created_at: string
  updated_at: string
}

function throwDb(error: { message?: string; code?: string }, hint = 'Database error'): never {
  throw new Error(`${hint}: ${error.message ?? 'unknown error'} (${error.code ?? 'no code'})`)
}

function mapCustomer(row: CustomerRow, orderIds: string[]): Customer {
  return {
    id: row.id,
    fullName: row.name,
    phone: row.phone,
    email: row.email,
    address: row.address,
    city: row.city,
    orderIds,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }
}

/** Supabase/PostgreSQL implementation of the customer repository. */
export class SupabaseCustomerRepository implements ICustomerRepository {
  private async fetchOrderIds(customerId: string): Promise<string[]> {
    const sb = getSupabase()
    const { data, error } = await sb
      .from('orders')
      .select('id')
      .eq('customer_id', customerId)
      .order('created_at', { ascending: false })
    if (error) throwDb(error, 'fetch customer orders')
    return ((data as { id: string }[] | null) ?? []).map((r) => r.id)
  }

  async upsertByCustomerInfo(info: CustomerInfo): Promise<Customer> {
    const sb = getSupabase()
    const email = info.email.trim().toLowerCase()

    const { data, error } = await sb
      .from('customers')
      .upsert(
        {
          name: info.fullName,
          phone: info.phone,
          email,
          address: info.address,
          city: info.city,
        },
        { onConflict: 'email' },
      )
      .select('*')
      .single()
    if (error) throwDb(error, 'upsert customer')
    const row = data as CustomerRow
    const orderIds = await this.fetchOrderIds(row.id)
    return mapCustomer(row, orderIds)
  }

  async findById(id: string): Promise<Customer | null> {
    const sb = getSupabase()
    const { data, error } = await sb.from('customers').select('*').eq('id', id).maybeSingle()
    if (error) throwDb(error, 'fetch customer')
    const row = data as CustomerRow | null
    if (!row) return null
    const orderIds = await this.fetchOrderIds(id)
    return mapCustomer(row, orderIds)
  }

  async findAll(query?: import('../types').CustomerListQuery): Promise<Customer[]> {
    const sb = getSupabase()
    let req = sb.from('customers').select('*')
    const search = query?.search?.trim()
    if (search) {
      req = req.or(`name.ilike.%${search}%,email.ilike.%${search}%,phone.ilike.%${search}%`)
    }
    req = req.order('created_at', { ascending: false })
    if (typeof query?.limit === 'number') req = req.limit(query.limit)
    else req = req.limit(100)
    if (typeof query?.offset === 'number' && query.offset > 0) {
      req = req.range(query.offset, query.offset + (query.limit ?? 100) - 1)
    }
    const { data, error } = await req
    if (error) throwDb(error, 'fetch customers')
    const rows = (data as CustomerRow[] | null) ?? []
    return Promise.all(rows.map(async (r) => mapCustomer(r, await this.fetchOrderIds(r.id))))
  }

  /**
   * No-op: in the relational model the link is implied by orders.customer_id,
   * which is set when the order is created. Kept to satisfy the interface.
   */
  async addOrder(_id: string, _orderId: string): Promise<void> {
    /* intentionally empty */
  }
}
