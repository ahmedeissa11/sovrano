import { Link } from 'react-router-dom'
import ProductImage from '../components/ProductImage'
import BrandArt from '../components/BrandArt'

const HERO_IMG = '/images/hero.jpg'

export default function Hero() {
  return (
    <section className="hero" id="top">
      <div className="hero__media">
        <ProductImage
          src={HERO_IMG}
          alt="A SOVRANO luxury automatic watch in dramatic low light"
          eager
          fallback={<BrandArt mode="watch" seed="hero" glow />}
        />
      </div>
      <div className="hero__overlay" aria-hidden="true" />

      <div className="hero__content container">
        <p className="eyebrow hero__eyebrow">SOVRANO · Maison Horlogère</p>
        <h1 className="hero__title">
          Time is the only
          <br />
          true luxury.
        </h1>
        <span className="separator separator--center hero__sep" aria-hidden="true" />
        <p className="hero__subtitle">
          Watches and accessories forged in shadow and champagne light — for those whose
          presence speaks before they do.
        </p>
        <div className="hero__cta">
          <Link to="/watches" className="btn btn--primary">
            Discover Watches
          </Link>
          <Link to="/shop" className="btn btn--ghost">
            Shop the Maison
          </Link>
        </div>
      </div>

      <a className="hero__scroll" href="#collections" aria-label="Scroll to collections">
        <span className="hero__scroll-line" aria-hidden="true" />
        <span className="hero__scroll-text">Scroll</span>
      </a>
    </section>
  )
}
