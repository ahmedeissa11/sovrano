import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import Logo from './Logo'

const FOOTER_LINKS: { heading: string; links: { label: string; to: string }[] }[] = [
  {
    heading: 'Collections',
    links: [
      { label: 'All pieces', to: '/shop' },
      { label: 'Watches', to: '/watches' },
      { label: 'Jewellery', to: '/accessories' },
    ],
  },
  {
    heading: 'Client care',
    links: [
      { label: 'The house', to: '/about' },
      { label: 'Cart', to: '/cart' },
      { label: 'Checkout', to: '/checkout' },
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
      <div className="container">
        <div className="footer__top">
          <div className="footer__brand">
            <Logo onDark subtitle="Fine Watches & Jewellery" />
            <p className="footer__statement">
              Watches and jewellery made in measured numbers, finished by hand, and built to be
              kept for a lifetime.
            </p>
          </div>

          <form className="footer__newsletter" onSubmit={onSubscribe} noValidate>
            <label htmlFor="footer-email" className="footer__newsletter-label">
              Join the list
            </label>
            <p className="footer__newsletter-note">
              New pieces and private previews, a few times a year.
            </p>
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
              <button type="submit" className="btn btn--light btn--sm">
                Subscribe
              </button>
            </div>
            {error ? (
              <p id="footer-email-error" className="footer__form-error">
                {error}
              </p>
            ) : null}
            {done ? <p className="footer__form-ok">You are on the list.</p> : null}
          </form>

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
          <p className="footer__copy">© {new Date().getFullYear()} WAQT. All rights reserved.</p>
          <div className="footer__social">
            <a
              className="footer__social-link"
              href="https://www.instagram.com/sovrano_111?igsh=MTFxOWNnMXlzMWhlMA%3D%3D&utm_source=qr"
              target="_blank"
              rel="noopener noreferrer"
            >
              Instagram
            </a>
            <a
              className="footer__social-link"
              href="https://www.tiktok.com/@sovrano_111"
              target="_blank"
              rel="noopener noreferrer"
            >
              TikTok
            </a>
          </div>
          <p className="footer__locale">Cairo · Egypt</p>
        </div>
      </div>
    </footer>
  )
}
