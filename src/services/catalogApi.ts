import { apiGet } from '../lib/apiClient'
import { adaptProduct, adaptProducts, type ApiProduct } from './productAdapter'
import type { Product } from '../types'

/**
 * Frontend catalog service. NO module-level cache — each call fetches fresh data
 * (concurrent calls are deduped via `inflight`). This ensures admin-created
 * products appear on the storefront without requiring a hard refresh.
 */

let inflight: Promise<Product[]> | null = null

export async function fetchProducts(): Promise<Product[]> {
  if (inflight) return inflight
  inflight = apiGet<ApiProduct[]>('/products')
    .then((items) => adaptProducts(items))
    .finally(() => { inflight = null })
  return inflight
}

export async function fetchProductById(id: string): Promise<Product | null> {
  try {
    const item = await apiGet<ApiProduct>(`/products/${encodeURIComponent(id)}`)
    return adaptProduct(item)
  } catch {
    const all = await fetchProducts().catch(() => [] as Product[])
    return all.find((p) => p.id === id) ?? null
  }
}
