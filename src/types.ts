// SOVRANO — domain types
// Product data is intentionally separated from the UI (see src/data/products.ts).
// These types are shaped to be easy to connect to a real backend later.

export type Category = 'Watches' | 'Accessories'

export type AccessoryType = 'Bracelets' | 'Chains' | 'Rings'

export interface Product {
  /** Stable unique identifier (used in /product/:id routes) */
  id: string
  name: string
  price: number
  category: Category
  /** Sub-type for Accessories: Bracelets / Chains / Rings. Undefined for watches. */
  subcategory?: AccessoryType
  description: string
  /** Editorial detail bullets shown on the product page. */
  details?: string[]
  /** Primary image (served from /images/...) */
  image: string
  /** Additional gallery images (optional). Falls back to [image] when absent. */
  gallery?: string[]
  stock: number
  featured?: boolean
  /** Short material/finish label used as refined secondary copy. */
  material?: string
}

export interface CartItem {
  product: Product
  quantity: number
}

export type AccessoryFilter = 'All' | AccessoryType
