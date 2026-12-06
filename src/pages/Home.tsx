import { Link } from 'react-router-dom'
import Hero from '../sections/Hero'
import ProductGrid from '../components/ProductGrid'
import Reveal from '../components/Reveal'
import { useFeaturedProducts } from '../hooks/useCatalog'

const SERVICES = [
  { k: 'Delivery', v: 'Complimentary across Egypt' },
  { k: 'Movements', v: 'Automatic' },
  { k: 'Finish', v: 'Hand-finished' },
  { k: 'Collection', v: 'Made in small numbers' },
]

const CATEGORIES = [
  {
    to: '/watches',
    label: 'Watches',
    line: 'Automatic movements',
    image: '/images/watches.jpg',
    alt: 'A gold WAQT automatic watch on black marble',
  },
  {
    to: '/accessories',
    label: 'Jewellery',
    line: 'Gold, onyx, silver',
    image: '/images/accessories.jpg',
    alt: 'Gold WAQT chain, signet ring and bracelet on dark slate',
  },
]

export default function Home() {
  const featured = useFeaturedProducts(8)

  return (
    <div className="page-fade">
      <Hero />

      {/* Service strip */}
      <section className="services" aria-label="Service">
        <div className="container services__inner">
          {SERVICES.map((s) => (
            <div key={s.k} className="services__item">
              <span className="services__k">{s.k}</span>
              <span className="services__v">{s.v}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Two category experiences */}
      <section className="section section--tight" id="collections" aria-label="Collections">
        <div className="container">
          <div className="cat-grid">
            {CATEGORIES.map((c, i) => (
              <Reveal key={c.to} delay={i * 90}>
                <Link to={c.to} className="cat-tile">
                  <div className="cat-tile__media">
                    <img src={c.image} alt={c.alt} loading="lazy" decoding="async" />
                  </div>
                  <div className="cat-tile__body">
                    <div>
                      <p className="cat-tile__label">{c.label}</p>
                      <p className="cat-tile__line">{c.line}</p>
                    </div>
                    <span className="cat-tile__arrow" aria-hidden="true">
                      <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.2">
                        <path d="M4 12h15M13 6l6 6-6 6" />
                      </svg>
                    </span>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Featured pieces */}
      <section className="section" aria-label="Selected pieces">
        <div className="container">
          <div className="shead">
            <div className="shead__top">
              <div>
                <p className="eyebrow">Selected</p>
                <h2 className="shead__title">Pieces of the season</h2>
              </div>
              <Link to="/shop" className="link-arrow shead__link">
                All pieces
              </Link>
            </div>
          </div>

          <ProductGrid products={featured} />
        </div>
      </section>

      {/* House statement */}
      <section className="statement" aria-label="The house">
        <div className="statement__media" aria-hidden="true">
          <img src="/images/hero.jpg" alt="" loading="lazy" decoding="async" />
        </div>
        <div className="container statement__inner">
          <Reveal>
            <p className="eyebrow eyebrow--light">The house</p>
          </Reveal>
          <Reveal delay={90}>
            <p className="statement__title">
              We do not chase attention.
              <br />
              We earn presence.
            </p>
          </Reveal>
          <Reveal delay={160}>
            <p className="statement__body">
              Every WAQT piece begins with a movement and a measure of restraint. Few are made,
              each one finished by hand, all of them built to be worn for decades rather than
              seasons.
            </p>
          </Reveal>
          <Reveal delay={220}>
            <Link to="/about" className="link-arrow link-arrow--light">
              Inside the house
            </Link>
          </Reveal>
        </div>
      </section>

      {/* Closing invitation */}
      <section className="section invite" aria-label="Find your piece">
        <div className="container invite__inner">
          <Reveal>
            <p className="eyebrow">An invitation</p>
          </Reveal>
          <Reveal delay={80}>
            <h2 className="invite__title">Find the piece you keep.</h2>
          </Reveal>
          <Reveal delay={150}>
            <Link to="/shop" className="btn btn--primary invite__btn">
              Browse the collection
            </Link>
          </Reveal>
        </div>
      </section>
    </div>
  )
}
