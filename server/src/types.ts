/**
 * SOVRANO API — domain types.
 *
 * This is the canonical backend shape. The frontend maps it to its own
 * `Product` via an adapter (see frontend src/services/productAdapter.ts).
 */

export type Category = 'Watches' | 'Accessories'

export type Subcategory = 'Bracelets' | 'Chains' | 'Rings'

export interface Product {
  id: string
  name: string
  price: number
  category: Category
  /** Present only for Accessories (Bracelets / Chains / Rings). */
  subcategory?: Subcategory
  description: string
  /** Editorial detail bullets. */
  details?: string[]
  /** Ordered image list; index 0 is the primary image. */
  images: string[]
  stock: number
  featured: boolean
  /** Short material / finish label. */
  material?: string
  createdAt: string
  updatedAt: string
}

/** Input used when creating a product (server assigns id + timestamps). */
export type ProductInput = Omit<Product, 'id' | 'createdAt' | 'updatedAt'>

/** Partial input for updates. */
export type ProductUpdate = Partial<ProductInput>

export interface CustomerInfo {
  fullName: string
  phone: string
  email: string
  address: string
  city: string
}

export interface Customer extends CustomerInfo {
  id: string
  orderIds: string[]
  createdAt: string
  updatedAt: string
}

export interface OrderItem {
  productId: string
  name: string
  unitPrice: number
  quantity: number
  /** Snapshot of line total (unitPrice * quantity) for historical accuracy. */
  lineTotal: number
}

export type OrderStatus =
  | 'pending'
  | 'confirmed'
  | 'processing'
  | 'shipped'
  | 'delivered'
  | 'cancelled'

export interface Order {
  id: string
  items: OrderItem[]
  customer: CustomerInfo
  customerId: string | null
  subtotal: number
  total: number
  currency: string
  status: OrderStatus
  paymentMethod?: string | null
  paymentStatus?: string
  createdAt: string
  updatedAt: string
}

/** Payload to create an order (from the cart / checkout). */
export interface CreateOrderInput {
  customer: CustomerInfo
  items: { productId: string; quantity: number }[]
}

export interface OrderListQuery {
  status?: OrderStatus
  paymentStatus?: string
  limit?: number
  offset?: number
}

export interface CustomerListQuery {
  search?: string
  limit?: number
  offset?: number
}

export const CATEGORIES: Category[] = ['Watches', 'Accessories']
export const SUBCATEGORIES: Subcategory[] = ['Bracelets', 'Chains', 'Rings']
export const ORDER_STATUSES: OrderStatus[] = [
  'pending',
  'confirmed',
  'processing',
  'shipped',
  'delivered',
  'cancelled',
]
