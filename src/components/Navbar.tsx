import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import Logo from './Logo'
import { useCart } from '../context/CartContext'

interface NavItem {
  to: string
  label: string
}

/** Routes that open with a full-bleed banner, where the bar can sit transparent. */
const HERO_ROUTES = ['/', '/shop', '/watches', '/accessories', '/about']

const NAV_ITEMS: NavItem[] = [
  { to: '/watches', label: 'Watches' },
  { to: '/accessories', label: 'Jewellery' },
  { to: '/shop', label: 'All pieces' },
  { to: '/about', label: 'The house' },
]

export default function Navbar() {
  const { count } = useCart()
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const location = useLocation()

  // Solidify the bar once the user scrolls past the hero edge.
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 32)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Close the drawer on route change.
  useEffect(() => {
    setMenuOpen(false)
  }, [location.pathname])

  // Close the drawer on Escape.
  useEffect(() => {
    if (!menuOpen) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [menuOpen])

  // Lock body scroll while the drawer is open.
  useEffect(() => {
    const original = document.body.style.overflow
    document.body.style.overflow = menuOpen ? 'hidden' : original
    return () => {
      document.body.style.overflow = original
    }
  }, [menuOpen])

  const overHero = HERO_ROUTES.includes(location.pathname)
  const solid = !overHero || scrolled || menuOpen

  return (
    <>
      <header className={`nav ${solid ? 'nav--solid' : ''} ${menuOpen ? 'nav--menu' : ''}`}>
        <div className="nav__notice">
          <p>Complimentary delivery across Egypt · Prices in EGP</p>
        </div>

        <div className="nav__inner container">
          <button
            type="button"
            className="nav__toggle"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            onClick={() => setMenuOpen((v) => !v)}
          >
            <span className="nav__bar" />
            <span className="nav__bar" />
          </button>

          <Link to="/" className="nav__brand" aria-label="WAQT — home">
            <Logo subtitle="Fine Watches" />
          </Link>

          <nav className="nav__links" aria-label="Primary navigation">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) => `nav__link ${isActive ? 'nav__link--active' : ''}`}
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="nav__actions">
            <Link to="/cart" className="nav__cart" aria-label={`Cart, ${count} item${count === 1 ? '' : 's'}`}>
              <svg
                className="nav__cart-icon"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.2"
                aria-hidden="true"
                focusable="false"
              >
                <path d="M4 7h16l-1.3 13H5.3L4 7Z" />
                <path d="M9 7V5.6a3 3 0 0 1 6 0V7" />
              </svg>
              <span className="nav__cart-label">Cart</span>
              <span className={`nav__badge ${count > 0 ? 'nav__badge--on' : ''}`} aria-hidden="true">
                {count}
              </span>
            </Link>
          </div>
        </div>
      </header>

      {/* Slide-in navigation drawer */}
      <div
        className={`nav__scrim ${menuOpen ? 'nav__scrim--open' : ''}`}
        onClick={() => setMenuOpen(false)}
        aria-hidden="true"
      />
      <aside
        id="mobile-menu"
        className={`nav__drawer ${menuOpen ? 'nav__drawer--open' : ''}`}
        aria-hidden={!menuOpen}
      >
        <div className="nav__drawer-head">
          <span className="nav__drawer-title">Menu</span>
          <button type="button" className="nav__drawer-close" onClick={() => setMenuOpen(false)} aria-label="Close menu">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden="true">
              <path d="M5 5l14 14M19 5L5 19" />
            </svg>
          </button>
        </div>

        <nav className="nav__drawer-links" aria-label="Mobile navigation">
          {NAV_ITEMS.map((item, i) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `nav__drawer-link ${isActive ? 'nav__drawer-link--active' : ''}`
              }
              style={{ transitionDelay: menuOpen ? `${0.12 + i * 0.06}s` : '0s' }}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <Link to="/cart" className="nav__drawer-cart">
          Cart
          <span className="nav__drawer-cart-count">{count}</span>
        </Link>

        <div className="nav__drawer-foot">
          <p>Cairo · Egypt</p>
          <div className="nav__drawer-social">
            <a
              href="https://www.instagram.com/sovrano_111?igsh=MTFxOWNnMXlzMWhlMA%3D%3D&utm_source=qr"
              target="_blank"
              rel="noopener noreferrer"
            >
              Instagram
            </a>
            <a href="https://www.tiktok.com/@sovrano_111" target="_blank" rel="noopener noreferrer">
              TikTok
            </a>
          </div>
        </div>
      </aside>
    </>
  )
}
