import type { CustomerInfo, Order, OrderItem, OrderListQuery, OrderStatus } from '../types'
import type { IOrderRepository } from './types'
import { getSupabase } from '../config/supabase'

const CURRENCY = 'USD'

interface OrderRow {
  id: string
  customer_id: string
  total: number
  status: OrderStatus
  payment_method: string | null
  payment_status: string
  created_at: string
  updated_at: string
}

interface OrderItemRow {
  id: string
  product_id: string
  name: string
  quantity: number
  price: number
}

interface CustomerRow {
  id: string
  name: string
  phone: string
  email: string
  address: string
  city: string
}

function throwDb(error: { message?: string; code?: string }, hint = 'Database error'): never {
  throw new Error(`${hint}: ${error.message ?? 'unknown error'} (${error.code ?? 'no code'})`)
}

function toCustomerInfo(c: CustomerRow): CustomerInfo {
  return { fullName: c.name, phone: c.phone, email: c.email, address: c.address, city: c.city }
}

function unknownCustomer(customerId: string): CustomerInfo {
  return { fullName: `[unknown customer ${customerId}]`, phone: '', email: '', address: '', city: '' }
}

function mapItem(i: OrderItemRow): OrderItem {
  return {
    productId: i.product_id,
    name: i.name,
    unitPrice: Number(i.price),
    quantity: i.quantity,
    lineTotal: Number(i.price) * i.quantity,
  }
}

function assembleOrder(order: OrderRow, customer: CustomerRow | null, items: OrderItemRow[]): Order {
  const orderItems = items.map(mapItem)
  const subtotal = orderItems.reduce((sum, i) => sum + i.lineTotal, 0)
  return {
    id: order.id,
    items: orderItems,
    customer: customer ? toCustomerInfo(customer) : unknownCustomer(order.customer_id),
    customerId: order.customer_id,
    subtotal,
    total: Number(order.total),
    currency: CURRENCY,
    status: order.status,
    paymentMethod: order.payment_method,
    paymentStatus: order.payment_status,
    createdAt: order.created_at,
    updatedAt: order.updated_at,
  }
}

/** Supabase/PostgreSQL implementation of the order repository. */
export class SupabaseOrderRepository implements IOrderRepository {
  async create(data: {
    items: OrderItem[]
    customer: CustomerInfo
    customerId: string | null
    subtotal: number
    total: number
    currency: string
  }): Promise<Order> {
    if (!data.customerId) {
      throw new Error('Cannot create an order without a customer.')
    }
    const sb = getSupabase()

    const rpcItems = data.items.map((i) => ({
      product_id: i.productId,
      name: i.name,
      quantity: i.quantity,
      price: i.unitPrice,
    }))

    const { data: orderId, error } = await sb.rpc('create_order', {
      p_customer_id: data.customerId,
      p_total: data.total,
      p_items: rpcItems,
      p_status: 'pending',
      p_payment_status: 'UNPAID',
    })
    if (error) throwDb(error, 'create order')
    const id = orderId as unknown as string

    const order = await this.findById(id)
    if (!order) throw new Error('Order was created but could not be retrieved.')
    return order
  }

  async findById(id: string): Promise<Order | null> {
    const sb = getSupabase()
    const { data: orderRow, error: oErr } = await sb
      .from('orders')
      .select('*')
      .eq('id', id)
      .maybeSingle()
    if (oErr) throwDb(oErr, 'fetch order')
    const order = orderRow as OrderRow | null
    if (!order) return null

    const customer = await this.fetchCustomer(order.customer_id)
    const { data: itemRows, error: iErr } = await sb
      .from('order_items')
      .select('id,product_id,name,quantity,price')
      .eq('order_id', id)
      .order('created_at', { ascending: true })
    if (iErr) throwDb(iErr, 'fetch order items')
    return assembleOrder(order, customer, (itemRows as OrderItemRow[] | null) ?? [])
  }

  async findAll(query?: OrderListQuery): Promise<Order[]> {
    const sb = getSupabase()
    let req = sb.from('orders').select('*')
    if (query?.status) req = req.eq('status', query.status)
    if (query?.paymentStatus) req = req.eq('payment_status', query.paymentStatus)
    req = req.order('created_at', { ascending: false })
    if (typeof query?.limit === 'number') req = req.limit(query.limit)
    else req = req.limit(100)
    if (typeof query?.offset === 'number' && query.offset > 0) req = req.range(
      query.offset,
      query.offset + (query.limit ?? 100) - 1,
    )
    const { data, error } = await req
    if (error) throwDb(error, 'fetch orders')
    const orders = (data as OrderRow[] | null) ?? []
    if (orders.length === 0) return []

    // Batch-load customers + items for all returned orders.
    const customerIds = [...new Set(orders.map((o) => o.customer_id))]
    const orderIds = orders.map((o) => o.id)

    const { data: cRows, error: cErr } = await sb
      .from('customers')
      .select('*')
      .in('id', customerIds)
    if (cErr) throwDb(cErr, 'fetch order customers')
    const customerMap = new Map<string, CustomerRow>()
    for (const c of (cRows as CustomerRow[] | null) ?? []) customerMap.set(c.id, c)

    const { data: iRows, error: iErr } = await sb
      .from('order_items')
      .select('id,order_id,product_id,name,quantity,price')
      .in('order_id', orderIds)
      .order('created_at', { ascending: true })
    if (iErr) throwDb(iErr, 'fetch order items')
    const itemMap = new Map<string, OrderItemRow[]>()
    for (const i of (iRows as (OrderItemRow & { order_id: string })[] | null) ?? []) {
      const arr = itemMap.get(i.order_id)
      if (arr) {
        arr.push(i)
      } else {
        itemMap.set(i.order_id, [i])
      }
    }

    return orders.map((o) =>
      assembleOrder(o, customerMap.get(o.customer_id) ?? null, itemMap.get(o.id) ?? []),
    )
  }

  async updateStatus(id: string, status: OrderStatus): Promise<Order | null> {
    const sb = getSupabase()
    const { error } = await sb.from('orders').update({ status }).eq('id', id)
    if (error) throwDb(error, 'update order status')
    return this.findById(id)
  }

  private async fetchCustomer(customerId: string): Promise<CustomerRow | null> {
    const sb = getSupabase()
    const { data, error } = await sb
      .from('customers')
      .select('*')
      .eq('id', customerId)
      .maybeSingle()
    if (error) throwDb(error, 'fetch order customer')
    return data as CustomerRow | null
  }
}
