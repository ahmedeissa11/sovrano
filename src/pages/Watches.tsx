import PageHero from '../components/PageHero'
import ProductGrid from '../components/ProductGrid'
import Reveal from '../components/Reveal'
import { useCategoryProducts } from '../hooks/useCatalog'

export default function Watches() {
  const watches = useCategoryProducts('Watches')

  return (
    <div className="page-fade">
      <PageHero
        eyebrow="Watches"
        title="Time, commanded."
        subtitle="Automatic movements housed in obsidian and champagne gold — instruments built to be felt before they are seen."
        image="/images/watches.jpg"
        imageAlt="A SOVRANO watch photographed on black marble"
        height="lg"
      />

      <section className="section" aria-label="Watches collection">
        <div className="container">
          <div className="category-intro">
            <Reveal>
              <p className="eyebrow">The Collection</p>
            </Reveal>
            <Reveal delay={90}>
              <p className="category-intro__text">
                Each timepiece is produced in limited numbers and finished by hand.
              </p>
            </Reveal>
          </div>

          <div className="shop-grid">
            <ProductGrid products={watches} />
          </div>
        </div>
      </section>
    </div>
  )
}
