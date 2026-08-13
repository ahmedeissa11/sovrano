import type { Product } from '../types'

/**
 * DEMO product imagery — visual-only placeholders for the storefront.
 *
 * These LOCAL photos exist purely so the shop looks complete and professional
 * during visual preview. They are NOT production data:
 *   - No Supabase records are modified
 *   - No Storage objects are created/overwritten
 *   - Product names, prices, IDs, stock and categories are untouched
 *
 * Real photography ALWAYS takes precedence: if a product already carries a real
 * photo (a Supabase Storage URL or a registered `/images/...` path), that is
 * shown and the demo image is never used (see `resolveProductImage`).
 *
 * If a demo file is ever missing, ProductImage falls back to the on-brand
 * BrandArt SVG — so there are never broken-image icons.
 *
 * To retire the demo set later: delete this file, its references in
 * ProductArt.tsx, and the REAL_PHOTOS demo entries in images.ts. Nothing else
 * depends on it.
 */

export const DEMO_WATCHES = [
  '/images/demo/watch-1.jpg',
  '/images/demo/watch-2.jpg',
  '/images/demo/watch-3.jpg',
  '/images/demo/watch-4.jpg',
  '/images/demo/watch-5.jpg',
  '/images/demo/watch-6.jpg',
]

export const DEMO_BRACELETS = [
  '/images/demo/bracelet-1.jpg',
  '/images/demo/bracelet-2.jpg',
  '/images/demo/bracelet-3.jpg',
]

export const DEMO_CHAINS = [
  '/images/demo/chain-1.jpg',
  '/images/demo/chain-2.jpg',
  '/images/demo/chain-3.jpg',
]

export const DEMO_RINGS = [
  '/images/demo/ring-1.jpg',
  '/images/demo/ring-2.jpg',
  '/images/demo/ring-3.jpg',
]

/** Every demo path, used to register them as loadable photos. */
export const DEMO_IMAGE_PATHS: string[] = [
  ...DEMO_WATCHES,
  ...DEMO_BRACELETS,
  ...DEMO_CHAINS,
  ...DEMO_RINGS,
]

/** Pick the right image set for a product's type. */
function bucketFor(product: Product): string[] {
  if (product.category === 'Watches') return DEMO_WATCHES
  switch (product.subcategory) {
    case 'Bracelets':
      return DEMO_BRACELETS
    case 'Chains':
      return DEMO_CHAINS
    case 'Rings':
      return DEMO_RINGS
    default:
      return DEMO_BRACELETS // generic accessory fallback
  }
}

/** Deterministic hash → stable index per product id (with a good finalizer so
 *  products spread evenly across a small image set, reducing repeats). */
function hashIndex(id: string): number {
  let h = 2166136261
  for (let i = 0; i < id.length; i++) {
    h ^= id.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  h = Math.imul(h ^ (h >>> 15), 0x85ebca6b)
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35)
  h ^= h >>> 16
  return h >>> 0
}

/**
 * Resolve a demo image for a product. The same product always maps to the same
 * base image; pass an `angle` (e.g. a gallery thumbnail index) to shift within
 * the bucket so a product gallery can show a few distinct images.
 */
export function demoImageFor(product: Product, angle?: string | number): string {
  const bucket = bucketFor(product)
  if (bucket.length === 0) return ''
  const base = hashIndex(product.id) % bucket.length
  if (angle == null) return bucket[base]
  const offset = typeof angle === 'number' ? angle : hashIndex(String(angle))
  return bucket[(base + offset) % bucket.length]
}
