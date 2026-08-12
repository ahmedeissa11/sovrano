import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useProduct, useRelated } from '../hooks/useCatalog'
import { useCart } from '../context/CartContext'
import { formatPrice } from '../lib/format'
import ProductArt from '../components/ProductArt'
import QuantityStepper from '../components/QuantityStepper'
import SectionHeading from '../components/SectionHeading'
import ProductGrid from '../components/ProductGrid'
import EmptyState from '../components/EmptyState'
import Reveal from '../components/Reveal'

export default function ProductDetails() {
  const { id } = useParams<{ id: string }>()
  const product = useProduct(id)
  const { addItem } = useCart()

  const [thumbIndex, setThumbIndex] = useState(0)
  const [qty, setQty] = useState(1)
  const [added, setAdded] = useState(false)

  // Reset interaction state whenever the product changes.
  useEffect(() => {
    setThumbIndex(0)
    setQty(1)
    setAdded(false)
  }, [id])

  // Hooks must run unconditionally — before the early return.
  const related = useRelated(product, 3)

  if (!product) {
    return (
      <div className="page-pad">
        <div className="container">
          <EmptyState
            title="Piece not found"
            message="This piece does not exist or has been retired from the Maison."
            actionLabel="Browse the catalogue"
            actionTo="/shop"
          />
        </div>
      </div>
    )
  }

  const galleryCount = product.gallery && product.gallery.length ? product.gallery.length : 1
  const label = product.subcategory ?? product.category
  const soldOut = product.stock <= 0
  const low = product.stock > 0 && product.stock <= 3

  const stockLabel = soldOut
    ? 'Currently unavailable'
    : low
      ? `Low stock — only ${product.stock} remaining`
      : 'In stock'

  const handleAdd = () => {
    addItem(product, qty)
    setAdded(true)
  }

  const changeQty = (next: number) => {
    setQty(next)
    setAdded(false)
  }

  return (
    <div className="page-fade page-pad">
      <div className="container">
        <nav className="crumbs" aria-label="Breadcrumb">
          <ol>
            <li>
              <Link to="/">Home</Link>
            </li>
            <li>
              <Link to="/shop">Shop</Link>
            </li>
            <li>
              <Link to={`/${product.category === 'Watches' ? 'watches' : 'accessories'}`}>
                {product.category}
              </Link>
            </li>
            <li aria-current="page">{product.name}</li>
          </ol>
        </nav>

        <div className="pd">
          {/* Gallery */}
          <div className="pd__gallery">
            <Reveal className="pd__main-wrap">
              <div className="pd__main">
                <ProductArt
                  key={thumbIndex}
                  product={product}
                  seedSuffix={thumbIndex}
                  glow
                />
              </div>
            </Reveal>

            {galleryCount > 1 ? (
              <div className="pd__thumbs" role="tablist" aria-label="Product gallery">
                {Array.from({ length: galleryCount }, (_, i) => (
                  <button
                    key={i}
                    type="button"
                    role="tab"
                    aria-selected={i === thumbIndex}
                    aria-label={`View angle ${i + 1}`}
                    className={`pd__thumb ${i === thumbIndex ? 'pd__thumb--active' : ''}`.trim()}
                    onClick={() => setThumbIndex(i)}
                  >
                    <ProductArt product={product} seedSuffix={i} />
                  </button>
                ))}
              </div>
            ) : null}
          </div>

          {/* Info */}
          <div className="pd__info">
            <Reveal>
              <p className="eyebrow">{label}</p>
            </Reveal>
            <Reveal delay={70}>
              <h1 className="pd__name">{product.name}</h1>
            </Reveal>
            <Reveal delay={130}>
              <span className="separator pd__sep" aria-hidden="true" />
            </Reveal>
            <Reveal delay={170}>
              <p className="pd__price price">{formatPrice(product.price)}</p>
            </Reveal>
            <Reveal delay={220}>
              <p className="pd__desc">{product.description}</p>
            </Reveal>

            <Reveal delay={270}>
              <p className={`pd__stock ${soldOut ? 'pd__stock--out' : ''} ${low ? 'pd__stock--low' : ''}`.trim()}>
                <span className="pd__stock-dot" aria-hidden="true" />
                {stockLabel}
              </p>
            </Reveal>

            <Reveal delay={320}>
              <div className="pd__purchase">
                <QuantityStepper
                  value={qty}
                  min={1}
                  max={soldOut ? 1 : product.stock}
                  onDecrement={() => changeQty(Math.max(1, qty - 1))}
                  onIncrement={() => changeQty(Math.min(product.stock, qty + 1))}
                  label={`Quantity of ${product.name}`}
                />
                <button
                  type="button"
                  className={`btn ${added ? 'btn--gold' : 'btn--primary'} pd__add`.trim()}
                  onClick={handleAdd}
                  disabled={soldOut}
                >
                  {soldOut ? 'Sold Out' : added ? 'Added ✓' : 'Add to Cart'}
                </button>
              </div>
            </Reveal>

            {added ? (
              <Reveal delay={60}>
                <Link to="/cart" className="link-underline pd__view-cart">
                  View cart &amp; checkout
                </Link>
              </Reveal>
            ) : null}

            {product.material ? (
              <Reveal delay={360}>
                <p className="pd__material">Finish — {product.material}</p>
              </Reveal>
            ) : null}

            {product.details && product.details.length ? (
              <Reveal delay={400}>
                <div className="pd__details">
                  <h2 className="pd__details-title">The Details</h2>
                  <ul>
                    {product.details.map((d) => (
                      <li key={d}>{d}</li>
                    ))}
                  </ul>
                </div>
              </Reveal>
            ) : null}
          </div>
        </div>
      </div>

      {related.length > 0 ? (
        <section className="section" aria-label="Related products">
          <div className="container">
            <SectionHeading eyebrow="Complementary" title="You may also consider" />
            <div className="shop-grid">
              <ProductGrid products={related} />
            </div>
          </div>
        </section>
      ) : null}
    </div>
  )
}
