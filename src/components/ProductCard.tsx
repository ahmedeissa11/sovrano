import { Link } from 'react-router-dom'
import type { Product } from '../types'
import { formatPrice } from '../lib/format'
import { useCart } from '../context/CartContext'
import ProductImage from './ProductImage'
import ProductArt from './ProductArt'

interface ProductCardProps {
  product: Product
  /** Adds the scroll-reveal class so the card animates in inside a stagger group. */
  reveal?: boolean
}

export default function ProductCard({ product, reveal = true }: ProductCardProps) {
  const { id, name, price, category, subcategory, image, stock, material } = product
  const label = subcategory ?? category
  const soldOut = stock <= 0
  const low = stock > 0 && stock <= 3
  const { addItem } = useCart()

  return (
    <article className={`pcard ${reveal ? 'reveal' : ''} ${soldOut ? 'pcard--sold' : ''}`.trim()}>
      <div className="pcard__media">
        <ProductImage
          src={image}
          alt={`${name} — ${label}`}
          fallback={<ProductArt product={product} glow />}
        />

        {soldOut ? (
          <span className="pcard__tag">Sold out</span>
        ) : (
          <button
            type="button"
            className="pcard__quick"
            onClick={() => addItem(product, 1)}
            aria-label={`Add ${name} to cart`}
          >
            Quick add
          </button>
        )}
      </div>

      <div className="pcard__body">
        <p className="pcard__cat">{label}</p>
        <h3 className="pcard__name">
          <Link to={`/product/${id}`}>{name}</Link>
        </h3>
        <p className="pcard__meta">
          <span className="pcard__price">{formatPrice(price)}</span>
          {low ? <span className="pcard__low">Only {stock} left</span> : null}
          {!low && material ? <span className="pcard__material">{material}</span> : null}
        </p>
      </div>
    </article>
  )
}
