import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import Logo from './Logo'
import { useCart } from '../context/CartContext'

interface NavItem {
  to: string
  label: string
}

const NAV_ITEMS: NavItem[] = [
  { to: '/shop', label: 'Shop' },
  { to: '/watches', label: 'Watches' },
  { to: '/accessories', label: 'Accessories' },
  { to: '/about', label: 'About' },
]

export default function Navbar() {
  const { count } = useCart()
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const location = useLocation()

  // Solidify the bar once the user scrolls past the hero edge.
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Close the mobile menu on route change.
  useEffect(() => {
    setMenuOpen(false)
  }, [location.pathname])

  // Close the mobile menu on Escape.
  useEffect(() => {
    if (!menuOpen) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [menuOpen])

  // Lock body scroll while the mobile menu is open.
  useEffect(() => {
    const original = document.body.style.overflow
    document.body.style.overflow = menuOpen ? 'hidden' : original
    return () => {
      document.body.style.overflow = original
    }
  }, [menuOpen])

  const solid = scrolled || menuOpen

  return (
    <header className={`nav ${solid ? 'nav--solid' : ''}`}>
      <div className="nav__inner container">
        <Link to="/" className="nav__brand" aria-label="SOVRANO — home">
          <Logo />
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
            <span className="nav__cart-label">Cart</span>
            <span className={`nav__badge ${count > 0 ? 'nav__badge--on' : ''}`} aria-hidden="true">
              {count}
            </span>
          </Link>

          <button
            type="button"
            className={`nav__toggle ${menuOpen ? 'nav__toggle--open' : ''}`}
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            onClick={() => setMenuOpen((v) => !v)}
          >
            <span className="nav__bar" />
            <span className="nav__bar" />
            <span className="nav__bar" />
          </button>
        </div>
      </div>

      {/* Full-screen mobile menu */}
      <div
        id="mobile-menu"
        className={`nav__mobile ${menuOpen ? 'nav__mobile--open' : ''}`}
        aria-hidden={!menuOpen}
      >
        <nav className="nav__mobile-links" aria-label="Mobile navigation">
          {NAV_ITEMS.map((item, i) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `nav__mobile-link ${isActive ? 'nav__mobile-link--active' : ''}`
              }
              style={{ transitionDelay: menuOpen ? `${0.08 + i * 0.07}s` : '0s' }}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
        <Link to="/cart" className="nav__mobile-cart">
          View Cart
          <span className={`nav__badge nav__badge--inline ${count > 0 ? 'nav__badge--on' : ''}`}>
            {count}
          </span>
        </Link>
        <p className="nav__mobile-tag">Maison Horlogère</p>
      </div>
    </header>
  )
}
