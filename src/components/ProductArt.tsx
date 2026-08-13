import BrandArt, { type ArtMode } from './BrandArt'
import ProductImage from './ProductImage'
import { hasPhoto } from '../data/images'
import { demoImageFor } from '../data/demoImages'
import type { Product } from '../types'

/** Map a product to its art mode. */
const modeFor = (product: Product): ArtMode => {
  if (product.category === 'Watches') return 'watch'
  switch (product.subcategory) {
    case 'Bracelets':
      return 'cuff'
    case 'Chains':
      return 'links'
    case 'Rings':
      return 'ring'
    default:
      return 'links'
  }
}

/**
 * Resolve the best available image src for a product:
 *   1. Real photography (a Supabase Storage URL or a registered real path) wins.
 *   2. Otherwise a visual-only DEMO image suited to the product type.
 *
 * Production product data is never changed — this only selects what to render.
 */
function resolveProductImage(product: Product, angle?: string | number): string {
  if (product.image && hasPhoto(product.image)) return product.image
  return demoImageFor(product, angle)
}

interface ProductArtProps {
  product: Product
  /** Vary the seed so the gallery can show "angle" variations of the same piece. */
  seedSuffix?: string | number
  glow?: boolean
}

/**
 * Product imagery. Shows a photo (real, or a visual-only demo placeholder) when
 * one is available, and gracefully falls back to the on-brand BrandArt SVG if a
 * photo is missing — so there are never broken-image icons.
 *
 * Used directly by the product details gallery AND as the fallback for
 * ProductImage on cards/cart, so a single source of truth drives every surface.
 */
export default function ProductArt({ product, seedSuffix, glow = false }: ProductArtProps) {
  const seed = seedSuffix != null ? `${product.id}-${seedSuffix}` : product.id
  return (
    <ProductImage
      src={resolveProductImage(product, seedSuffix)}
      alt={product.name}
      fallback={<BrandArt mode={modeFor(product)} seed={seed} glow={glow} />}
    />
  )
}
