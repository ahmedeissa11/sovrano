import type { AccessoryType, Category, Product } from '../types'

/** Shape returned by the SOVRANO API. */
export interface ApiProduct {
  id: string
  name: string
  price: number
  category: Category
  subcategory?: AccessoryType
  description: string
  details?: string[]
  images: string[]
  stock: number
  featured: boolean
  material?: string
  createdAt?: string
  updatedAt?: string
}

/** Convert an API product to the frontend Product shape. */
export function adaptProduct(api: ApiProduct): Product {
  const primary = api.images?.[0] ?? ''
  return {
    id: api.id,
    name: api.name,
    price: api.price,
    category: api.category,
    subcategory: api.subcategory,
    description: api.description,
    details: api.details,
    image: primary,
    gallery: api.images?.length ? [...api.images] : [primary],
    stock: api.stock,
    featured: api.featured,
    material: api.material,
  }
}

export function adaptProducts(items: ApiProduct[]): Product[] {
  return items.map(adaptProduct)
}
