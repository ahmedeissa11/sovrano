import { Link } from 'react-router-dom'
import type { Product } from '../types'
import { formatPrice } from '../lib/format'
import ProductImage from './ProductImage'
import ProductArt from './ProductArt'

interface ProductCardProps {
  product: Product
  /** Adds the scroll-reveal class so the card animates in inside a stagger group. */
  reveal?: boolean
}

export default function ProductCard({ product, reveal = true }: ProductCardProps) {
  const { id, name, price, category, subcategory, description, image, stock } = product
  const label = subcategory ?? category
  const soldOut = stock <= 0
  const low = stock > 0 && stock <= 3

  return (
    <article className={`pcard ${reveal ? 'reveal' : ''} ${soldOut ? 'pcard--sold' : ''}`.trim()}>
      <div className="pcard__media">
        <ProductImage
          src={image}
          alt={`${name} — ${label}`}
          fallback={<ProductArt product={product} glow />}
        />
        {soldOut ? <span className="pcard__sold">Sold Out</span> : null}
      </div>

      <div className="pcard__body">
        <h3 className="pcard__name">{name}</h3>
        <span className="separator pcard__sep" aria-hidden="true" />
        <p className="pcard__cat">{label}</p>
        <p className="pcard__desc">{description}</p>
        <div className="pcard__foot">
          <span className="pcard__price price">{formatPrice(price)}</span>
          {low ? <span className="pcard__low">Only {stock} remaining</span> : null}
        </div>
      </div>

      <Link
        to={`/product/${id}`}
        className="pcard__link"
        aria-label={`View ${name}`}
        tabIndex={soldOut ? -1 : 0}
      />
    </article>
  )
}
