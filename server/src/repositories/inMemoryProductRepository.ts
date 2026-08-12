import type { Product, ProductInput, ProductUpdate } from '../types'
import type { IProductRepository, ProductQuery } from './types'
import { seedProducts } from '../data/seedProducts'
import { generateId, slugify } from '../utils/id'

/**
 * In-memory product repository. Not persistent — resets on restart.
 * Used as the dev fallback when Supabase is not configured.
 */
export class InMemoryProductRepository implements IProductRepository {
  private items: Product[]

  constructor(initial: Product[] = seedProducts) {
    this.items = initial.map((p) => ({
      ...p,
      images: [...p.images],
      details: p.details ? [...p.details] : undefined,
    }))
  }

  async findAll(query?: ProductQuery): Promise<Product[]> {
    let result = [...this.items]
    if (query?.category) result = result.filter((p) => p.category === query.category)
    if (query?.subcategory) result = result.filter((p) => p.subcategory === query.subcategory)
    if (query?.featured !== undefined) result = result.filter((p) => p.featured === query.featured)
    if (typeof query?.limit === 'number') result = result.slice(0, query.limit)
    return result
  }

  async findFeatured(limit?: number): Promise<Product[]> {
    const featured = this.items.filter((p) => p.featured)
    return typeof limit === 'number' ? featured.slice(0, limit) : featured
  }

  async findById(id: string): Promise<Product | null> {
    const found = this.items.find((p) => p.id === id)
    return found ? { ...found } : null
  }

  async create(data: ProductInput): Promise<Product> {
    const ts = new Date().toISOString()
    const id = data.name ? slugify(data.name) || generateId() : generateId()
    const product: Product = {
      ...data,
      id,
      images: [...data.images],
      details: data.details ? [...data.details] : undefined,
      createdAt: ts,
      updatedAt: ts,
    }
    this.items.push(product)
    return { ...product }
  }

  async update(id: string, data: ProductUpdate): Promise<Product | null> {
    const idx = this.items.findIndex((p) => p.id === id)
    if (idx === -1) return null
    const current = this.items[idx]
    const updated: Product = {
      ...current,
      ...data,
      id: current.id,
      createdAt: current.createdAt,
      images: data.images ? [...data.images] : current.images,
      details: data.details ? [...data.details] : current.details,
      updatedAt: new Date().toISOString(),
    }
    this.items[idx] = updated
    return { ...updated }
  }

  async delete(id: string): Promise<boolean> {
    const before = this.items.length
    this.items = this.items.filter((p) => p.id !== id)
    return this.items.length < before
  }
}
