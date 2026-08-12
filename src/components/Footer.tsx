import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import Logo from './Logo'

const FOOTER_LINKS: { heading: string; links: { label: string; to: string }[] }[] = [
  {
    heading: 'Maison',
    links: [
      { label: 'Shop All', to: '/shop' },
      { label: 'Watches', to: '/watches' },
      { label: 'Accessories', to: '/accessories' },
      { label: 'About', to: '/about' },
    ],
  },
  {
    heading: 'Client Care',
    links: [
      { label: 'Shopping Cart', to: '/cart' },
      { label: 'Checkout', to: '/checkout' },
      { label: 'Contact', to: '/about' },
    ],
  },
]

export default function Footer() {
  const [email, setEmail] = useState('')
  const [done, setDone] = useState(false)
  const [error, setError] = useState('')

  const onSubscribe = (e: FormEvent) => {
    e.preventDefault()
    const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
    if (!valid) {
      setError('Please enter a valid email address.')
      return
    }
    setError('')
    setDone(true)
    setEmail('')
  }

  return (
    <footer className="footer">
      <div className="container footer__inner">
        <div className="footer__top">
          <div className="footer__brand">
            <Logo subtitle="Maison Horlogère" />
            <p className="footer__statement">
              Premium watches and accessories, crafted for those who command quiet power.
            </p>

            <form className="footer__newsletter" onSubmit={onSubscribe} noValidate>
              <label htmlFor="footer-email" className="footer__newsletter-label">
                Join the list
              </label>
              <div className="footer__newsletter-field">
                <input
                  id="footer-email"
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  placeholder="Email address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  aria-invalid={!!error}
                  aria-describedby={error ? 'footer-email-error' : undefined}
                />
                <button type="submit" className="btn btn--sm btn--gold">
                  Subscribe
                </button>
              </div>
              {error ? (
                <p id="footer-email-error" className="footer__form-error">
                  {error}
                </p>
              ) : null}
              {done ? <p className="footer__form-ok">Welcome to the Maison.</p> : null}
            </form>
          </div>

          <nav className="footer__nav" aria-label="Footer">
            {FOOTER_LINKS.map((col) => (
              <div key={col.heading} className="footer__col">
                <h3 className="footer__heading">{col.heading}</h3>
                <ul>
                  {col.links.map((l) => (
                    <li key={l.label}>
                      <Link to={l.to} className="footer__link">
                        {l.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        <div className="footer__bottom">
          <p className="footer__copy">
            © {new Date().getFullYear()} SOVRANO. All rights reserved.
          </p>
          <p className="footer__locale">Maison Horlogère · Est. MMXXV</p>
        </div>
      </div>
    </footer>
  )
}
