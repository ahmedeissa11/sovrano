import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useProduct, useRelated } from '../hooks/useCatalog'
import { useCart } from '../context/CartContext'
import { formatPrice } from '../lib/format'
import ProductArt from '../components/ProductArt'
import { hasPhoto } from '../data/images'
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
  const purchaseRef = useRef<HTMLDivElement>(null)
  const [showBar, setShowBar] = useState(false)

  // Reset interaction state whenever the product changes.
  useEffect(() => {
    setThumbIndex(0)
    setQty(1)
    setAdded(false)
  }, [id])

  // Mobile sticky purchase bar: appears once the main buy row has scrolled away.
  useEffect(() => {
    const onScroll = () => {
      const el = purchaseRef.current
      if (!el) return
      setShowBar(el.getBoundingClientRect().bottom < 0)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [product?.id])

  // Hooks must run unconditionally — before the early return.
  const related = useRelated(product, 3)

  if (!product) {
    return (
      <div className="page-pad">
        <div className="container">
          <EmptyState
            title="Piece not found"
            message="This piece does not exist or has been retired from the collection."
            actionLabel="Browse the catalogue"
            actionTo="/shop"
          />
        </div>
      </div>
    )
  }

  // A real multi-photo gallery is shown as-is. For demo photography we show one
  // honest photograph and derive "angles" as crops of that same shot, so the
  // gallery never implies a different piece.
  const galleryList =
    product.gallery && product.gallery.length ? product.gallery : product.image ? [product.image] : []
  const realGallery = galleryList.some((src) => hasPhoto(src))
  const DEMO_ANGLES: { pos: string; zoom: number }[] = [
    { pos: '50% 50%', zoom: 1 },
    { pos: '50% 34%', zoom: 1.6 },
    { pos: '50% 76%', zoom: 1.45 },
  ]
  const galleryCount = realGallery ? Math.max(galleryList.length, 1) : DEMO_ANGLES.length
  const angleStyle = (index: number): CSSProperties | undefined => {
    if (realGallery) return undefined
    const a = DEMO_ANGLES[index % DEMO_ANGLES.length]
    return { '--zoom': a.zoom, '--pos': a.pos } as CSSProperties
  }
  const label = product.subcategory ?? product.category
  const soldOut = product.stock <= 0
  const low = product.stock > 0 && product.stock <= 3

  const stockLabel = soldOut
    ? 'Currently unavailable'
    : low
      ? `Only ${product.stock} remaining`
      : 'In stock'

  const handleAdd = () => {
    addItem(product, qty)
    setAdded(true)
  }

  const changeQty = (next: number) => {
    setQty(next)
    setAdded(false)
  }

  const categoryPath = product.category === 'Watches' ? '/watches' : '/accessories'
  const categoryLabel = product.category === 'Watches' ? 'Watches' : 'Jewellery'

  return (
    <div className="page-fade page-pad">
      <div className="container">
        <nav className="crumbs" aria-label="Breadcrumb">
          <ol>
            <li>
              <Link to="/">Home</Link>
            </li>
            <li>
              <Link to={categoryPath}>{categoryLabel}</Link>
            </li>
            <li aria-current="page">{product.name}</li>
          </ol>
        </nav>

        <div className="pd">
          {/* Gallery */}
          <div className="pd__gallery">
            <div className="pd__main" style={angleStyle(thumbIndex)}>
              <ProductArt product={product} glow />
            </div>

            {galleryCount > 1 ? (
              <div className="pd__thumbs" role="tablist" aria-label="Product gallery">
                {Array.from({ length: galleryCount }, (_, i) => (
                  <button
                    key={i}
                    type="button"
                    role="tab"
                    aria-selected={i === thumbIndex}
                    aria-label={
                      realGallery ? `View image ${i + 1}` : `View detail ${i + 1} of ${galleryCount}`
                    }
                    className={`pd__thumb ${i === thumbIndex ? 'pd__thumb--active' : ''}`.trim()}
                    onClick={() => setThumbIndex(i)}
                    style={angleStyle(i)}
                  >
                    <ProductArt product={product} />
                  </button>
                ))}
              </div>
            ) : null}
          </div>

          {/* Info */}
          <div className="pd__info">
            <Reveal>
              <p className="eyebrow">
                {label === categoryLabel ? categoryLabel : `${categoryLabel} · ${label}`}
              </p>
            </Reveal>
            <Reveal delay={60}>
              <h1 className="pd__name">{product.name}</h1>
            </Reveal>
            <Reveal delay={110}>
              <p className="pd__price">{formatPrice(product.price)}</p>
            </Reveal>
            <Reveal delay={160}>
              <p className="pd__desc">{product.description}</p>
            </Reveal>

            <Reveal delay={200}>
              <p className={`pd__stock ${soldOut ? 'pd__stock--out' : ''} ${low ? 'pd__stock--low' : ''}`.trim()}>
                <span className="pd__stock-dot" aria-hidden="true" />
                {stockLabel}
              </p>
            </Reveal>

            <div className="pd__purchase" ref={purchaseRef}>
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
                className={`btn btn--primary pd__add ${added ? 'btn--added' : ''}`.trim()}
                onClick={handleAdd}
                disabled={soldOut}
              >
                {soldOut ? 'Sold out' : added ? 'Added to cart' : 'Add to cart'}
              </button>
            </div>

            {added ? (
              <p className="pd__added">
                Added. <Link to="/cart" className="link-arrow">View cart</Link>
              </p>
            ) : null}

            <ul className="pd__assurances">
              <li>Complimentary delivery across Egypt</li>
              <li>Order confirmed by our team before dispatch</li>
              <li>{product.material ? `Finish — ${product.material}` : 'Hand-finished by our atelier'}</li>
            </ul>

            {product.details && product.details.length ? (
              <div className="acc">
                <details open>
                  <summary className="acc__head">
                    <span>Details &amp; specification</span>
                    <span className="acc__icon" aria-hidden="true" />
                  </summary>
                  <ul className="acc__list">
                    {product.details.map((d) => (
                      <li key={d}>{d}</li>
                    ))}
                  </ul>
                </details>

                <details>
                  <summary className="acc__head">
                    <span>Delivery</span>
                    <span className="acc__icon" aria-hidden="true" />
                  </summary>
                  <div className="acc__body">
                    <p>
                      Complimentary delivery across Egypt. Your order is confirmed by our team
                      before it leaves the atelier.
                    </p>
                  </div>
                </details>

                <details>
                  <summary className="acc__head">
                    <span>Enquiries</span>
                    <span className="acc__icon" aria-hidden="true" />
                  </summary>
                  <div className="acc__body">
                    <p>
                      Questions on this piece? Write to us through Instagram or TikTok and we will
                      come back to you with details.
                    </p>
                  </div>
                </details>
              </div>
            ) : null}
          </div>
        </div>
      </div>

      {related.length > 0 ? (
        <section className="section" aria-label="Related pieces">
          <div className="container">
            <SectionHeading eyebrow="Complementary" title="You may also consider" />
            <ProductGrid products={related} staggerStep={3} className="product-grid--3" />
          </div>
        </section>
      ) : null}

      {/* Mobile sticky purchase bar */}
      <div className={`buybar ${showBar && !soldOut ? 'buybar--on' : ''}`} aria-hidden={!showBar}>
        <div className="buybar__info">
          <p className="buybar__name">{product.name}</p>
          <p className="buybar__price">{formatPrice(product.price)}</p>
        </div>
        <button type="button" className="btn btn--primary buybar__btn" onClick={() => addItem(product, qty)}>
          Add to cart
        </button>
      </div>
    </div>
  )
}
