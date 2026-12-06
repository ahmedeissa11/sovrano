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
 * Resolve the best available image src for a product at a given gallery angle:
 *   1. The REAL photo at the requested gallery index wins (a Supabase Storage
 *      URL or a registered real path). This is what makes a multi-image gallery
 *      show each distinct uploaded image instead of repeating the primary.
 *   2. Otherwise a visual-only DEMO image suited to the product type.
 *
 * `angle` is the gallery/thumbnail index (0 = primary). When omitted (e.g. on
 * product cards / cart), the primary image is used. Single-image products and
 * demo/SVG fallback products behave exactly as before. Production data is never
 * changed — this only selects what to render.
 */
export function resolveProductImage(product: Product, angle?: string | number): string {
  // Real photos live in product.gallery (the full ordered list); fall back to a
  // single-item list built from the primary image.
  const gallery =
    product.gallery && product.gallery.length > 0
      ? product.gallery
      : product.image
        ? [product.image]
        : []

  const idx = typeof angle === 'number' ? angle : 0
  const candidate = gallery[idx] ?? product.image ?? ''

  // Real photo for this specific angle wins; otherwise keep the demo fallback.
  // Demo photos are one-per-product on purpose: a gallery must never show a
  // DIFFERENT piece at another angle. The product page fakes extra angles by
  // cropping the same photograph (see ProductDetails).
  if (candidate && hasPhoto(candidate)) return candidate
  return demoImageFor(product)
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
