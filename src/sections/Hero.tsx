import { Link } from 'react-router-dom'
import ProductImage from '../components/ProductImage'
import BrandArt from '../components/BrandArt'

const HERO_IMG = '/images/hero.jpg'
const HERO_IMG_MOBILE = '/images/hero-mobile.jpg'

export default function Hero() {
  return (
    <section className="hero" id="top">
      <div className="hero__media">
        <div className="hero__shot hero__shot--desktop">
          <ProductImage
            src={HERO_IMG}
            alt="A gold WAQT automatic watch photographed on black volcanic stone"
            eager
            fallback={<BrandArt mode="watch" seed="hero" glow />}
          />
        </div>
        <div className="hero__shot hero__shot--mobile">
          <ProductImage
            src={HERO_IMG_MOBILE}
            alt="A gold WAQT automatic watch with a black dial resting on volcanic stone"
            fallback={<BrandArt mode="watch" seed="hero" glow />}
          />
        </div>
      </div>
      <div className="hero__overlay" aria-hidden="true" />

      <div className="hero__inner container">
        <div className="hero__content">
          <p className="eyebrow hero__eyebrow">WAQT · Maison Horlogère</p>
          <h1 className="hero__title">
            Time, kept
            <br />
            beautifully.
          </h1>
          <p className="hero__subtitle">
            Automatic watches and fine jewellery, made in small numbers and finished by hand.
          </p>
          <div className="hero__cta">
            <Link to="/watches" className="btn btn--light">
              Explore watches
            </Link>
            <Link to="/shop" className="link-arrow hero__link">
              The full collection
            </Link>
          </div>
        </div>

        <div className="hero__meta">
          <div className="hero__meta-item">
            <span className="hero__meta-k">Delivery</span>
            <span className="hero__meta-v">Across Egypt</span>
          </div>
          <div className="hero__meta-item">
            <span className="hero__meta-k">Prices</span>
            <span className="hero__meta-v">In EGP</span>
          </div>
        </div>
      </div>

      <a className="hero__scroll" href="#collections" aria-label="Scroll to collections">
        <span className="hero__scroll-text">Scroll</span>
        <span className="hero__scroll-line" aria-hidden="true" />
      </a>
    </section>
  )
}
