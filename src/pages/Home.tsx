import Hero from '../sections/Hero'
import SplitFeature from '../components/SplitFeature'
import SectionHeading from '../components/SectionHeading'
import ProductGrid from '../components/ProductGrid'
import Reveal from '../components/Reveal'
import { useFeaturedProducts } from '../hooks/useCatalog'

export default function Home() {
  const featured = useFeaturedProducts(6)

  return (
    <div className="page-fade">
      <Hero />

      {/* Two major editorial category experiences */}
      <section className="section" id="collections" aria-label="Collections">
        <div className="container">
          <div className="collections-stack">
            <SplitFeature
              eyebrow="Watches"
              title="Time, measured in shadow."
              description="Automatic movements, obsidian dials, and cases finished in champagne gold. Each watch is built to be felt before it is seen."
              image="/images/watches.jpg"
              imageAlt="A SOVRANO dress watch photographed on black marble"
              ctaLabel="Explore Watches"
              ctaTo="/watches"
              artMode="watch"
            />
            <SplitFeature
              eyebrow="Accessories"
              title="The weight of intention."
              description="Bracelets, chains, and rings shaped by hand in gold and onyx — objects of quiet authority designed to be worn, and inherited."
              image="/images/accessories.jpg"
              imageAlt="SOVRANO gold chain, bracelet, and ring arranged on dark slate"
              ctaLabel="Explore Accessories"
              ctaTo="/accessories"
              flip
              artMode="links"
            />
          </div>
        </div>
      </section>

      {/* Featured products */}
      <section className="section" aria-label="Featured products">
        <div className="container">
          <SectionHeading
            eyebrow="Selected"
            title="Featured pieces"
            description="A curated view of the Maison — the pieces that define the SOVRANO character."
            linkLabel="View the full catalogue"
            linkTo="/shop"
          />
          <div className="home-grid">
            <ProductGrid products={featured} />
          </div>
        </div>
      </section>

      {/* Brand statement */}
      <section className="section brand-statement" aria-label="The Maison">
        <div className="container-narrow text-center">
          <Reveal>
            <p className="eyebrow">The Maison</p>
          </Reveal>
          <Reveal delay={90}>
            <h2 className="brand-statement__title">
              We do not chase attention.
              <br />
              We earn presence.
            </h2>
          </Reveal>
          <Reveal delay={160}>
            <span className="separator separator--center" aria-hidden="true" />
          </Reveal>
          <Reveal delay={220}>
            <p className="brand-statement__body">
              SOVRANO is a maison built on restraint. Every piece is conceived in shadow and
              finished in light — designed to be inherited, not merely noticed. We make few,
              and we make them to last.
            </p>
          </Reveal>
          <Reveal delay={300}>
            <p className="brand-statement__sign">SOVRANO</p>
          </Reveal>
        </div>
      </section>
    </div>
  )
}
