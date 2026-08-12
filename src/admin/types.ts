// Admin-side domain types (backend shapes).
export interface AdminProduct {
  id: string
  name: string
  price: number
  category: 'Watches' | 'Accessories'
  subcategory?: 'Bracelets' | 'Chains' | 'Rings'
  description: string
  details?: string[]
  images: string[]
  stock: number
  featured: boolean
  material?: string
  createdAt: string
  updatedAt: string
}

export interface AdminOrderItem {
  productId: string
  name: string
  unitPrice: number
  quantity: number
  lineTotal: number
}

export interface AdminOrder {
  id: string
  items: AdminOrderItem[]
  customer: { fullName: string; phone: string; email: string; address: string; city: string }
  customerId: string | null
  subtotal: number
  total: number
  currency: string
  status: string
  paymentMethod?: string | null
  paymentStatus?: string
  createdAt: string
  updatedAt: string
}

export interface AdminCustomer {
  id: string
  fullName: string
  phone: string
  email: string
  address: string
  city: string
  orderIds: string[]
  createdAt: string
  updatedAt: string
}

export interface DashboardData {
  totals: { products: number; orders: number; pendingOrders: number; customers: number }
  lowStockProducts: AdminProduct[]
  recentOrders: AdminOrder[]
  statusSummary: { status: string; count: number }[]
}
