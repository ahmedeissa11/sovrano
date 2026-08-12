import type { Product } from '../types'
import ProductCard from './ProductCard'
import Reveal from './Reveal'

interface ProductGridProps {
  products: Product[]
  className?: string
  /** Number of items per stagger "row" before the delay resets. */
  staggerStep?: number
}

/**
 * Responsive, editorial product grid. Each card is wrapped in a scroll-reveal
 * with an incremental delay so products fade up with a subtle stagger.
 */
export default function ProductGrid({ products, className = '', staggerStep = 4 }: ProductGridProps) {
  if (products.length === 0) return null

  return (
    <div className={`product-grid ${className}`.trim()}>
      {products.map((product, i) => (
        <Reveal key={product.id} delay={(i % staggerStep) * 90}>
          <ProductCard product={product} reveal={false} />
        </Reveal>
      ))}
    </div>
  )
}
