import type {
  Category,
  Customer,
  CustomerInfo,
  CustomerListQuery,
  Order,
  OrderListQuery,
  OrderStatus,
  Product,
  ProductInput,
  ProductUpdate,
  Subcategory,
} from '../types'

export interface ProductQuery {
  category?: Category
  subcategory?: Subcategory
  featured?: boolean
  limit?: number
}

/**
 * Repository contracts. Both the in-memory and the Supabase/Postgres
 * implementations satisfy these, so services/controllers/frontend never change.
 */
export interface IProductRepository {
  findAll(query?: ProductQuery): Promise<Product[]>
  findFeatured(limit?: number): Promise<Product[]>
  findById(id: string): Promise<Product | null>
  create(data: ProductInput): Promise<Product>
  update(id: string, data: ProductUpdate): Promise<Product | null>
  delete(id: string): Promise<boolean>
}

export interface IOrderRepository {
  create(data: {
    items: Order['items']
    customer: CustomerInfo
    customerId: string | null
    subtotal: number
    total: number
    currency: string
  }): Promise<Order>
  findById(id: string): Promise<Order | null>
  findAll(query?: OrderListQuery): Promise<Order[]>
  updateStatus(id: string, status: OrderStatus): Promise<Order | null>
}

export interface ICustomerRepository {
  upsertByCustomerInfo(info: CustomerInfo): Promise<Customer>
  findById(id: string): Promise<Customer | null>
  findAll(query?: CustomerListQuery): Promise<Customer[]>
  addOrder(id: string, orderId: string): Promise<void>
}

export interface Repositories {
  products: IProductRepository
  orders: IOrderRepository
  customers: ICustomerRepository
}
