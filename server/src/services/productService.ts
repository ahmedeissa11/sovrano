import type { Category, Product, ProductInput, ProductUpdate, Subcategory } from '../types'
import type { IProductRepository, ProductQuery } from '../repositories/types'
import { ApiError } from '../utils/ApiError'

export class ProductService {
  constructor(private products: IProductRepository) {}

  async getAll(query?: ProductQuery): Promise<Product[]> {
    return this.products.findAll(query)
  }

  async getFeatured(limit?: number): Promise<Product[]> {
    return this.products.findFeatured(limit)
  }

  async getById(id: string): Promise<Product> {
    const product = await this.products.findById(id)
    if (!product) throw ApiError.notFound(`Product '${id}' was not found.`)
    return product
  }

  async getByCategory(category: Category, subcategory?: Subcategory): Promise<Product[]> {
    return this.products.findAll({ category, subcategory })
  }

  async create(input: ProductInput): Promise<Product> {
    this.assertSubcategoryRules(input.category, input.subcategory)
    return this.products.create(input)
  }

  async update(id: string, input: ProductUpdate): Promise<Product> {
    const existing = await this.products.findById(id)
    if (!existing) throw ApiError.notFound(`Product '${id}' was not found.`)

    const merged: ProductInput = {
      name: input.name ?? existing.name,
      price: input.price ?? existing.price,
      category: input.category ?? existing.category,
      subcategory: input.subcategory ?? existing.subcategory,
      description: input.description ?? existing.description,
      details: input.details ?? existing.details,
      images: input.images ?? existing.images,
      stock: input.stock ?? existing.stock,
      featured: input.featured ?? existing.featured,
      material: input.material ?? existing.material,
    }
    this.assertSubcategoryRules(merged.category, merged.subcategory)
    const updated = await this.products.update(id, merged)
    return updated ?? existing
  }

  async remove(id: string): Promise<void> {
    const deleted = await this.products.delete(id)
    if (!deleted) throw ApiError.notFound(`Product '${id}' was not found.`)
  }

  /** Watches have no subcategory; Accessories may carry one of the allowed types. */
  private assertSubcategoryRules(category: Category, subcategory?: Subcategory) {
    if (category === 'Watches' && subcategory !== undefined) {
      throw ApiError.badRequest('Watches cannot have a subcategory.')
    }
    if (category === 'Accessories' && subcategory !== undefined) {
      const allowed: Subcategory[] = ['Bracelets', 'Chains', 'Rings']
      if (!allowed.includes(subcategory)) {
        throw ApiError.badRequest(`Invalid subcategory '${subcategory}' for Accessories.`)
      }
    }
  }
}
