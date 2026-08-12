import PageHero from '../components/PageHero'
import SplitFeature from '../components/SplitFeature'
import SectionHeading from '../components/SectionHeading'
import Reveal from '../components/Reveal'
import { Link } from 'react-router-dom'

const VALUES = [
  {
    title: 'Restraint',
    text: 'We design away everything that is not essential. What remains is intention.',
  },
  {
    title: 'Craft',
    text: 'Each piece is produced in limited numbers and finished by hand, never rushed.',
  },
  {
    title: 'Legacy',
    text: 'Objects made to be inherited and worn for decades, not replaced next season.',
  },
]

export default function About() {
  return (
    <div className="page-fade">
      <PageHero
        eyebrow="The Maison"
        title="About SOVRANO"
        subtitle="A maison of watches and accessories built on a single belief — that true luxury is quiet."
        image="/images/accessories.jpg"
        imageAlt="SOVRANO accessories arranged on dark slate"
        height="lg"
        artMode="cuff"
      />

      <section className="section">
        <div className="container">
          <SplitFeature
            eyebrow="Our Philosophy"
            title="Presence over noise."
            description="SOVRANO was founded on the idea that the most powerful objects do not announce themselves. They are felt — in weight, in finish, in the way they age with their owner. We work in shadow and champagne light, in gold and onyx, making few pieces to exacting standards."
            image="/images/watches.jpg"
            imageAlt="A SOVRANO watch photographed in low light"
            ctaLabel="Discover Watches"
            ctaTo="/watches"
          />
        </div>
      </section>

      <section className="section">
        <div className="container">
          <SectionHeading
            eyebrow="What We Stand For"
            title="Three convictions."
            align="center"
          />
          <div className="values">
            {VALUES.map((v, i) => (
              <Reveal key={v.title} delay={i * 90} className="value">
                <span className="value__mark" aria-hidden="true">
                  <svg width="26" height="26" viewBox="0 0 26 26" fill="none">
                    <path d="M13 1 L25 13 L13 25 L1 13 Z" stroke="currentColor" strokeWidth="1" />
                  </svg>
                </span>
                <h3 className="value__title">{v.title}</h3>
                <span className="separator" aria-hidden="true" />
                <p className="value__text">{v.text}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container-narrow text-center">
          <Reveal>
            <p className="eyebrow">An Invitation</p>
          </Reveal>
          <Reveal delay={90}>
            <h2 className="about-cta__title">Find your piece.</h2>
          </Reveal>
          <Reveal delay={180}>
            <p className="about-cta__text">
              Explore the catalogue and discover what the Maison has crafted for you.
            </p>
          </Reveal>
          <Reveal delay={260}>
            <Link to="/shop" className="btn btn--primary about-cta__btn">
              Explore the Catalogue
            </Link>
          </Reveal>
        </div>
      </section>
    </div>
  )
}
