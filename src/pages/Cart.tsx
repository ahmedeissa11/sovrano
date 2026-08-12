import { Link } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { formatPrice } from '../lib/format'
import ProductImage from '../components/ProductImage'
import ProductArt from '../components/ProductArt'
import QuantityStepper from '../components/QuantityStepper'
import EmptyState from '../components/EmptyState'
import Reveal from '../components/Reveal'

export default function Cart() {
  const { items, subtotal, count, increment, decrement, removeItem, clear } = useCart()

  if (items.length === 0) {
    return (
      <div className="page-fade page-pad">
        <div className="container">
          <header className="page-head">
            <p className="eyebrow">Shopping Cart</p>
            <h1 className="page-head__title">Your cart</h1>
          </header>
          <EmptyState
            title="Your cart is empty"
            message="You have yet to choose a piece. Discover what the Maison has crafted for you."
            actionLabel="Discover the Maison"
            actionTo="/shop"
          />
        </div>
      </div>
    )
  }

  return (
    <div className="page-fade page-pad">
      <div className="container">
        <header className="page-head">
          <p className="eyebrow">Shopping Cart</p>
          <h1 className="page-head__title">
            Your cart <span className="page-head__count">({count})</span>
          </h1>
        </header>

        <div className="cart">
          <div className="cart__items">
            {items.map((item) => {
              const { product, quantity } = item
              const label = product.subcategory ?? product.category
              return (
                <Reveal key={product.id} className="cart-line-wrap">
                  <div className="cart-line">
                    <Link
                      to={`/product/${product.id}`}
                      className="cart-line__media"
                      aria-label={product.name}
                    >
                      <ProductImage
                        src={product.image}
                        alt={`${product.name} — ${label}`}
                        fallback={<ProductArt product={product} />}
                      />
                    </Link>

                    <div className="cart-line__body">
                      <p className="cart-line__cat">{label}</p>
                      <Link to={`/product/${product.id}`} className="cart-line__name">
                        {product.name}
                      </Link>
                      <p className="cart-line__each">{formatPrice(product.price)} each</p>

                      <div className="cart-line__controls">
                        <QuantityStepper
                          value={quantity}
                          min={1}
                          max={product.stock}
                          onDecrement={() => decrement(product.id)}
                          onIncrement={() => increment(product.id)}
                          label={`Quantity of ${product.name}`}
                        />
                        <button
                          type="button"
                          className="cart-line__remove"
                          onClick={() => removeItem(product.id)}
                        >
                          Remove
                        </button>
                      </div>
                    </div>

                    <div className="cart-line__total price">{formatPrice(product.price * quantity)}</div>
                  </div>
                </Reveal>
              )
            })}

            <button type="button" className="cart__clear" onClick={clear}>
              Clear cart
            </button>
          </div>

          <aside className="cart__summary" aria-label="Order summary">
            <h2 className="cart__summary-title">Summary</h2>

            <dl className="cart__totals">
              <div className="cart__totals-row">
                <dt>Subtotal</dt>
                <dd>{formatPrice(subtotal)}</dd>
              </div>
              <div className="cart__totals-row cart__totals-row--muted">
                <dt>Shipping</dt>
                <dd>Complimentary</dd>
              </div>
              <div className="cart__totals-row cart__totals-row--muted">
                <dt>Taxes</dt>
                <dd>Calculated at checkout</dd>
              </div>
              <div className="cart__totals-row cart__totals-row--total">
                <dt>Total</dt>
                <dd className="price">{formatPrice(subtotal)}</dd>
              </div>
            </dl>

            <Link to="/checkout" className="btn btn--primary btn--block">
              Proceed to Checkout
            </Link>
            <Link to="/shop" className="link-underline cart__continue">
              Continue shopping
            </Link>

            <p className="cart__note">
              Secure, frontend-only checkout for demonstration. No payment is processed.
            </p>
          </aside>
        </div>
      </div>
    </div>
  )
}
