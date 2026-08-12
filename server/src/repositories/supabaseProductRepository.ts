import type { Product, ProductInput, ProductUpdate } from '../types'
import type { IProductRepository, ProductQuery } from './types'
import { getSupabase } from '../config/supabase'
import { generateId, slugify } from '../utils/id'

interface ProductRow {
  id: string
  name: string
  description: string
  price: number
  category: Product['category']
  subcategory: Product['subcategory'] | null
  stock: number
  featured: boolean
  material: string | null
  details: string[] | null
  created_at: string
  updated_at: string
}

interface ImageRow {
  product_id: string
  image_url: string
  display_order: number
}

function throwDb(error: { message?: string; code?: string }, hint = 'Database error'): never {
  throw new Error(`${hint}: ${error.message ?? 'unknown error'} (${error.code ?? 'no code'})`)
}

function toInsertRow(data: ProductInput) {
  return {
    name: data.name,
    description: data.description,
    price: data.price,
    category: data.category,
    subcategory: data.subcategory ?? null,
    stock: data.stock,
    featured: data.featured,
    material: data.material ?? null,
    details: data.details ?? null,
  }
}

function mapProduct(row: ProductRow, images: ImageRow[]): Product {
  const ordered = [...images].sort((a, b) => a.display_order - b.display_order)
  return {
    id: row.id,
    name: row.name,
    price: Number(row.price),
    category: row.category,
    subcategory: row.subcategory ?? undefined,
    description: row.description,
    details: row.details ?? undefined,
    images: ordered.map((i) => i.image_url),
    stock: row.stock,
    featured: row.featured,
    material: row.material ?? undefined,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }
}

/** Supabase/PostgreSQL implementation of the product repository. */
export class SupabaseProductRepository implements IProductRepository {
  private async fetchImages(ids: string[]): Promise<Record<string, ImageRow[]>> {
    if (ids.length === 0) return {}
    const sb = getSupabase()
    const { data, error } = await sb
      .from('product_images')
      .select('product_id,image_url,display_order')
      .in('product_id', ids)
    if (error) throwDb(error, 'fetch product images')
    const map: Record<string, ImageRow[]> = {}
    for (const img of (data as ImageRow[] | null) ?? []) {
      ;(map[img.product_id] ??= []).push(img)
    }
    return map
  }

  async findAll(query?: ProductQuery): Promise<Product[]> {
    const sb = getSupabase()
    let req = sb.from('products').select('*')
    if (query?.category) req = req.eq('category', query.category)
    if (query?.subcategory) req = req.eq('subcategory', query.subcategory)
    if (query?.featured !== undefined) req = req.eq('featured', query.featured)
    const { data, error } = await req.order('created_at', { ascending: true })
    if (error) throwDb(error, 'fetch products')
    const rows = (data as ProductRow[] | null) ?? []
    const images = await this.fetchImages(rows.map((r) => r.id))
    let result = rows.map((r) => mapProduct(r, images[r.id] ?? []))
    if (typeof query?.limit === 'number') result = result.slice(0, query.limit)
    return result
  }

  async findFeatured(limit?: number): Promise<Product[]> {
    const sb = getSupabase()
    const { data, error } = await sb
      .from('products')
      .select('*')
      .eq('featured', true)
      .order('created_at', { ascending: true })
    if (error) throwDb(error, 'fetch featured products')
    const rows = (data as ProductRow[] | null) ?? []
    const images = await this.fetchImages(rows.map((r) => r.id))
    const result = rows.map((r) => mapProduct(r, images[r.id] ?? []))
    return typeof limit === 'number' ? result.slice(0, limit) : result
  }

  async findById(id: string): Promise<Product | null> {
    const sb = getSupabase()
    const { data, error } = await sb.from('products').select('*').eq('id', id).maybeSingle()
    if (error) throwDb(error, 'fetch product')
    const row = data as ProductRow | null
    if (!row) return null
    const images = await this.fetchImages([id])
    return mapProduct(row, images[id] ?? [])
  }

  async create(data: ProductInput): Promise<Product> {
    const sb = getSupabase()
    const id = data.name ? slugify(data.name) || generateId() : generateId()

    const { data: inserted, error } = await sb
      .from('products')
      .insert({ id, ...toInsertRow(data) })
      .select('*')
      .single()
    if (error) throwDb(error, 'create product')
    const row = inserted as ProductRow

    await this.replaceImages(id, data.images)

    const created = await this.findById(id)
    return created ?? mapProduct(row, [])
  }

  async update(id: string, data: ProductUpdate): Promise<Product | null> {
    const sb = getSupabase()
    const existing = await this.findById(id)
    if (!existing) return null

    const patch: Record<string, unknown> = { updated_at: new Date().toISOString() }
    if (data.name !== undefined) patch.name = data.name
    if (data.description !== undefined) patch.description = data.description
    if (data.price !== undefined) patch.price = data.price
    if (data.category !== undefined) patch.category = data.category
    if (data.subcategory !== undefined) patch.subcategory = data.subcategory ?? null
    if (data.stock !== undefined) patch.stock = data.stock
    if (data.featured !== undefined) patch.featured = data.featured
    if (data.material !== undefined) patch.material = data.material ?? null
    if (data.details !== undefined) patch.details = data.details ?? null

    const { error } = await sb.from('products').update(patch).eq('id', id)
    if (error) throwDb(error, 'update product')

    if (data.images) await this.replaceImages(id, data.images)

    return this.findById(id)
  }

  async delete(id: string): Promise<boolean> {
    const sb = getSupabase()
    const { error } = await sb.from('products').delete().eq('id', id)
    if (error) {
      // 23503 = foreign_key_violation: product is referenced by order history.
      if (error.code === '23503') {
        throw new Error('Cannot delete a product that is referenced by order history.')
      }
      throwDb(error, 'delete product')
    }
    const found = await this.findById(id)
    return found === null
  }

  private async replaceImages(productId: string, images: string[]): Promise<void> {
    const sb = getSupabase()
    const { error: delErr } = await sb.from('product_images').delete().eq('product_id', productId)
    if (delErr) throwDb(delErr, 'replace product images (delete)')

    if (images.length > 0) {
      const rows = images.map((image_url, index) => ({
        product_id: productId,
        image_url,
        display_order: index,
      }))
      const { error: insErr } = await sb.from('product_images').insert(rows)
      if (insErr) throwDb(insErr, 'replace product images (insert)')
    }
  }
}
