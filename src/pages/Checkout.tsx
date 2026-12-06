import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { formatPrice } from '../lib/format'
import EmptyState from '../components/EmptyState'

interface FormState {
  fullName: string
  phone: string
  email: string
  address: string
  city: string
}

type FormErrors = Partial<Record<keyof FormState, string>>

const EMPTY: FormState = { fullName: '', phone: '', email: '', address: '', city: '' }

function validate(values: FormState): FormErrors {
  const errors: FormErrors = {}
  if (values.fullName.trim().length < 2) errors.fullName = 'Please enter your full name.'
  if (!/^[+\d][\d\s-]{6,}$/.test(values.phone.trim())) errors.phone = 'Enter a valid phone number.'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) errors.email = 'Enter a valid email address.'
  if (values.address.trim().length < 5) errors.address = 'Please enter your street address.'
  if (values.city.trim().length < 2) errors.city = 'Please enter your city.'
  return errors
}

export default function Checkout() {
  const { items, subtotal, count, clear } = useCart()
  const [values, setValues] = useState<FormState>(EMPTY)
  const [errors, setErrors] = useState<FormErrors>({})
  const [placed, setPlaced] = useState(false)
  const [orderRef, setOrderRef] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [orderError, setOrderError] = useState('')

  const update = (key: keyof FormState, val: string) => {
    setValues((v) => ({ ...v, [key]: val }))
    setErrors((e) => ({ ...e, [key]: undefined }))
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setOrderError('')
    const found = validate(values)
    setErrors(found)
    if (Object.keys(found).length > 0) {
      const first = Object.keys(found)[0]
      document.getElementById(`field-${first}`)?.focus()
      return
    }

    // Send the real order to the backend.
    setSubmitting(true)
    try {
      const API_BASE = (import.meta.env.VITE_API_URL ?? '/api').replace(/\/$/, '')
      const res = await fetch(`${API_BASE}/orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customer: {
            fullName: values.fullName.trim(),
            phone: values.phone.trim(),
            email: values.email.trim(),
            address: values.address.trim(),
            city: values.city.trim(),
          },
          items: items.map(({ product, quantity }) => ({ productId: product.id, quantity })),
        }),
      })
      const body = await res.json()
      if (!res.ok) {
        const msg = body?.error?.message || `Order failed (${res.status})`
        setOrderError(msg)
        return
      }
      setOrderRef(body.id?.slice(0, 12) || 'WAQT-CONFIRMED')
      setPlaced(true)
      clear()
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } catch {
      setOrderError('Network error — please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  // Success view
  if (placed) {
    return (
      <div className="page-fade page-pad">
        <div className="container">
          <div className="co-success">
            <span className="co-success__mark" aria-hidden="true">
              <svg width="46" height="46" viewBox="0 0 46 46" fill="none">
                <circle cx="23" cy="23" r="22" stroke="currentColor" strokeWidth="0.9" />
                <path d="M14 24 L20 30 L32 17" stroke="currentColor" strokeWidth="1.1" fill="none" />
              </svg>
            </span>
            <p className="eyebrow">Order received</p>
            <h1 className="co-success__title">Thank you.</h1>
            <p className="co-success__text">
              Your order has reached us. Our team will confirm it with you shortly.
            </p>
            <p className="co-success__ref">
              Reference <span>{orderRef}</span>
            </p>
            <Link to="/shop" className="btn btn--primary">
              Continue shopping
            </Link>
          </div>
        </div>
      </div>
    )
  }

  // Nothing to check out
  if (items.length === 0) {
    return (
      <div className="page-fade page-pad">
        <div className="container">
          <header className="page-head">
            <p className="eyebrow">Checkout</p>
            <h1 className="page-head__title">Checkout</h1>
          </header>
          <EmptyState
            title="Nothing to check out"
            message="Your cart is empty. Choose a piece to continue."
            actionLabel="Browse the collection"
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
          <p className="eyebrow">Checkout</p>
          <h1 className="page-head__title">Checkout</h1>
        </header>

        <form className="checkout" onSubmit={handleSubmit} noValidate>
          <div className="checkout__form">
            <section className="co-block">
              <div className="co-block__head">
                <span className="co-block__num">01</span>
                <h2 className="co-block__title">Contact</h2>
              </div>

              <div className="field">
                <label className="field__label" htmlFor="field-fullName">
                  Full name
                </label>
                <input
                  id="field-fullName"
                  className="input"
                  type="text"
                  autoComplete="name"
                  value={values.fullName}
                  onChange={(e) => update('fullName', e.target.value)}
                  aria-invalid={!!errors.fullName}
                  aria-describedby={errors.fullName ? 'err-fullName' : undefined}
                />
                {errors.fullName ? (
                  <p id="err-fullName" className="field__error">
                    {errors.fullName}
                  </p>
                ) : null}
              </div>

              <div className="co-row">
                <div className="field">
                  <label className="field__label" htmlFor="field-phone">
                    Phone
                  </label>
                  <input
                    id="field-phone"
                    className="input"
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    placeholder="+20"
                    value={values.phone}
                    onChange={(e) => update('phone', e.target.value)}
                    aria-invalid={!!errors.phone}
                    aria-describedby={errors.phone ? 'err-phone' : undefined}
                  />
                  {errors.phone ? (
                    <p id="err-phone" className="field__error">
                      {errors.phone}
                    </p>
                  ) : null}
                </div>

                <div className="field">
                  <label className="field__label" htmlFor="field-email">
                    Email
                  </label>
                  <input
                    id="field-email"
                    className="input"
                    type="email"
                    inputMode="email"
                    autoComplete="email"
                    value={values.email}
                    onChange={(e) => update('email', e.target.value)}
                    aria-invalid={!!errors.email}
                    aria-describedby={errors.email ? 'err-email' : undefined}
                  />
                  {errors.email ? (
                    <p id="err-email" className="field__error">
                      {errors.email}
                    </p>
                  ) : null}
                </div>
              </div>
            </section>

            <section className="co-block">
              <div className="co-block__head">
                <span className="co-block__num">02</span>
                <h2 className="co-block__title">Delivery</h2>
              </div>

              <div className="field">
                <label className="field__label" htmlFor="field-address">
                  Address
                </label>
                <input
                  id="field-address"
                  className="input"
                  type="text"
                  autoComplete="street-address"
                  value={values.address}
                  onChange={(e) => update('address', e.target.value)}
                  aria-invalid={!!errors.address}
                  aria-describedby={errors.address ? 'err-address' : undefined}
                />
                {errors.address ? (
                  <p id="err-address" className="field__error">
                    {errors.address}
                  </p>
                ) : null}
              </div>

              <div className="field">
                <label className="field__label" htmlFor="field-city">
                  City
                </label>
                <input
                  id="field-city"
                  className="input"
                  type="text"
                  autoComplete="address-level2"
                  value={values.city}
                  onChange={(e) => update('city', e.target.value)}
                  aria-invalid={!!errors.city}
                  aria-describedby={errors.city ? 'err-city' : undefined}
                />
                {errors.city ? (
                  <p id="err-city" className="field__error">
                    {errors.city}
                  </p>
                ) : null}
              </div>

              <p className="co-block__note">Delivery across Egypt is complimentary.</p>
            </section>

            <section className="co-block">
              <div className="co-block__head">
                <span className="co-block__num">03</span>
                <h2 className="co-block__title">Confirmation</h2>
              </div>
              <p className="co-block__note">
                No payment is taken on this page. Our team confirms your order and arranges payment
                and delivery with you directly.
              </p>
            </section>
          </div>

          {/* Order summary */}
          <aside className="co-summary" aria-label="Order summary">
            <h2 className="co-summary__title">
              Your order <span>{count}</span>
            </h2>

            <ul className="co-summary__items">
              {items.map(({ product, quantity }) => (
                <li key={product.id} className="co-summary__item">
                  <span className="co-summary__item-name">
                    {product.name}
                    <span className="co-summary__item-qty">× {quantity}</span>
                  </span>
                  <span className="co-summary__item-price">{formatPrice(product.price * quantity)}</span>
                </li>
              ))}
            </ul>

            <dl className="totals">
              <div className="totals__row">
                <dt>Subtotal</dt>
                <dd>{formatPrice(subtotal)}</dd>
              </div>
              <div className="totals__row">
                <dt>Delivery</dt>
                <dd>Complimentary</dd>
              </div>
              <div className="totals__row totals__row--total">
                <dt>Total</dt>
                <dd>{formatPrice(subtotal)}</dd>
              </div>
            </dl>

            <button type="submit" className="btn btn--primary btn--block" disabled={submitting}>
              {submitting ? 'Placing order…' : 'Place order'}
            </button>
            {orderError ? <p className="field__error co-summary__error">{orderError}</p> : null}
          </aside>
        </form>
      </div>
    </div>
  )
}
