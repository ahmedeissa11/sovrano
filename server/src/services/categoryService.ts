import type { Category, Subcategory } from '../types'
import { CATEGORIES, SUBCATEGORIES } from '../types'
import type { IProductRepository } from '../repositories/types'
import { ApiError } from '../utils/ApiError'

interface CategorySummary {
  slug: Category
  name: string
  count: number
  subcategories?: { slug: Subcategory; name: string; count: number }[]
}

export class CategoryService {
  constructor(private products: IProductRepository) {}

  async list(): Promise<CategorySummary[]> {
    const all = await this.products.findAll()

    return CATEGORIES.map((category) => {
      const inCategory = all.filter((p) => p.category === category)
      const summary: CategorySummary = {
        slug: category,
        name: category,
        count: inCategory.length,
      }
      if (category === 'Accessories') {
        summary.subcategories = SUBCATEGORIES.map((sub) => ({
          slug: sub,
          name: sub,
          count: inCategory.filter((p) => p.subcategory === sub).length,
        }))
      }
      return summary
    })
  }

  async productsByCategory(category: Category, subcategory?: Subcategory) {
    if (!CATEGORIES.includes(category)) {
      throw ApiError.badRequest(`Invalid category '${category}'.`)
    }
    if (subcategory !== undefined && !SUBCATEGORIES.includes(subcategory)) {
      throw ApiError.badRequest(`Invalid subcategory '${subcategory}'.`)
    }
    return this.products.findAll({ category, subcategory })
  }
}
