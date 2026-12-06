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
        subtitle="Automatic movements housed in steel, onyx and champagne gold — instruments made to be felt before they are seen."
        image="/images/watches.jpg"
        imageAlt="A gold WAQT automatic watch on black marble"
        height="lg"
        meta={`${watches.length} references`}
      />

      <section className="section section--tight" aria-label="Watches collection">
        <div className="container">
          <div className="collection-intro">
            <Reveal>
              <p className="collection-intro__text">
                Each reference is produced in limited numbers and finished by hand in our Cairo
                atelier.
              </p>
            </Reveal>
            <Reveal delay={80}>
              <p className="collection-intro__count">
                {watches.length} {watches.length === 1 ? 'piece' : 'pieces'}
              </p>
            </Reveal>
          </div>

          <ProductGrid products={watches} />
        </div>
      </section>
    </div>
  )
}
