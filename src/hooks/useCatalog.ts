import { useEffect, useMemo, useState } from 'react'
import type { Category, Product } from '../types'
import {
  getProductById,
  getRelated,
  products as staticProducts,
} from '../data/products'
import { fetchProductById, fetchProducts } from '../services/catalogApi'

/**
 * Catalog hooks.
 * Each hook renders INSTANTLY from the static fallback (so the site never breaks),
 * then silently refreshes from the API. No module-level cache — fresh data on
 * every mount. Admin-created products appear without a hard refresh.
 */

export function useProducts(): Product[] {
  const [data, setData] = useState<Product[]>(staticProducts)
  useEffect(() => {
    let active = true
    fetchProducts()
      .then((list) => { if (active) setData(list) })
      .catch(() => { /* keep static fallback */ })
    return () => { active = false }
  }, [])
  return data
}

export function useFeaturedProducts(limit?: number): Product[] {
  const all = useProducts()
  return useMemo(() => {
    const featured = all.filter((p) => p.featured)
    return typeof limit === 'number' ? featured.slice(0, limit) : featured
  }, [all, limit])
}

export function useCategoryProducts(category: Category): Product[] {
  const all = useProducts()
  return useMemo(() => all.filter((p) => p.category === category), [all, category])
}

export function useProduct(id: string | undefined): Product | undefined {
  const [product, setProduct] = useState<Product | undefined>(() => getProductById(id))
  useEffect(() => {
    setProduct(getProductById(id))
    if (!id) return
    let active = true
    fetchProductById(id)
      .then((p) => { if (active && p) setProduct(p) })
      .catch(() => { /* keep static fallback */ })
    return () => { active = false }
  }, [id])
  return product
}

export function useRelated(product: Product | undefined, limit = 3): Product[] {
  return useMemo(
    () => (product ? getRelated(product, limit) : []),
    [product, limit],
  )
}
