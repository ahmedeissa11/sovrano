import { Link } from 'react-router-dom'
import PageHero from '../components/PageHero'
import SectionHeading from '../components/SectionHeading'
import Reveal from '../components/Reveal'

const VALUES = [
  {
    n: '01',
    title: 'Restraint',
    text: 'We design away everything that is not essential. What remains is intention.',
  },
  {
    n: '02',
    title: 'Craft',
    text: 'Each piece is produced in limited numbers and finished by hand, never rushed.',
  },
  {
    n: '03',
    title: 'Longevity',
    text: 'Objects made to be inherited and worn for decades, not replaced next season.',
  },
]

export default function About() {
  return (
    <div className="page-fade">
      <PageHero
        eyebrow="The house"
        title="About WAQT"
        subtitle="A house of watches and jewellery built on a single belief — that true luxury is quiet."
        image="/images/accessories.jpg"
        imageAlt="Gold WAQT chain, signet ring and bracelet on dark slate"
        height="lg"
        artMode="cuff"
      />

      <section className="section">
        <div className="container">
          <div className="about-split">
            <div className="about-split__media">
              <img src="/images/watches.jpg" alt="A WAQT watch photographed in low light" loading="lazy" />
            </div>
            <div className="about-split__body">
              <Reveal>
                <p className="eyebrow">Our philosophy</p>
              </Reveal>
              <Reveal delay={80}>
                <h2 className="about-split__title">Presence over noise.</h2>
              </Reveal>
              <Reveal delay={140}>
                <p className="about-split__text">
                  WAQT was founded on the idea that the most powerful objects do not announce
                  themselves. They are felt — in weight, in finish, in the way they age with their
                  owner. We work in shadow and champagne light, in gold and onyx, making few pieces
                  to exacting standards.
                </p>
              </Reveal>
              <Reveal delay={200}>
                <Link to="/watches" className="link-arrow">
                  Discover watches
                </Link>
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      <section className="section section--tight">
        <div className="container">
          <SectionHeading eyebrow="What we stand for" title="Three convictions." />
          <div className="values">
            {VALUES.map((v, i) => (
              <Reveal key={v.title} delay={i * 80}>
                <div className="value">
                  <span className="value__num">{v.n}</span>
                  <h3 className="value__title">{v.title}</h3>
                  <p className="value__text">{v.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section invite">
        <div className="container invite__inner">
          <Reveal>
            <p className="eyebrow">An invitation</p>
          </Reveal>
          <Reveal delay={80}>
            <h2 className="invite__title">Find your piece.</h2>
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
