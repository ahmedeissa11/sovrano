import BrandArt, { type ArtMode } from './BrandArt'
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

interface ProductArtProps {
  product: Product
  /** Vary the seed so the gallery can show "angle" variations of the same piece. */
  seedSuffix?: string | number
  glow?: boolean
}

/** Product imagery rendered as on-brand art (used while photography is pending). */
export default function ProductArt({ product, seedSuffix, glow = false }: ProductArtProps) {
  const seed = seedSuffix != null ? `${product.id}-${seedSuffix}` : product.id
  return <BrandArt mode={modeFor(product)} seed={seed} glow={glow} />
}
