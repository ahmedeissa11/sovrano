import { Link } from 'react-router-dom'
import Reveal from './Reveal'
import ProductImage from './ProductImage'
import BrandArt, { type ArtMode } from './BrandArt'

interface PageHeroProps {
  eyebrow: string
  title: string
  subtitle?: string
  image: string
  imageAlt: string
  ctaLabel?: string
  ctaTo?: string
  height?: 'lg' | 'md'
  artMode?: ArtMode
  /** Optional line of small meta shown bottom-right (e.g. "6 pieces"). */
  meta?: string
}

/**
 * Full-bleed editorial banner used to open category and content pages.
 * Dark photography, ivory type, one controlled gradient for legibility.
 */
export default function PageHero({
  eyebrow,
  title,
  subtitle,
  image,
  imageAlt,
  ctaLabel,
  ctaTo,
  height = 'lg',
  artMode = 'watch',
  meta,
}: PageHeroProps) {
  return (
    <section className={`pagehero pagehero--${height}`}>
      <div className="pagehero__media">
        <ProductImage
          src={image}
          alt={imageAlt}
          eager
          fallback={<BrandArt mode={artMode} seed={`${artMode}-page`} glow />}
        />
      </div>
      <div className="pagehero__overlay" aria-hidden="true" />
      <div className="pagehero__content container">
        <Reveal>
          <p className="eyebrow eyebrow--light pagehero__eyebrow">{eyebrow}</p>
        </Reveal>
        <Reveal delay={80}>
          <h1 className="pagehero__title">{title}</h1>
        </Reveal>
        {subtitle ? (
          <Reveal delay={150}>
            <p className="pagehero__subtitle">{subtitle}</p>
          </Reveal>
        ) : null}
        {ctaLabel && ctaTo ? (
          <Reveal delay={210}>
            <Link to={ctaTo} className="btn btn--light pagehero__cta">
              {ctaLabel}
            </Link>
          </Reveal>
        ) : null}
      </div>
      {meta ? <span className="pagehero__meta">{meta}</span> : null}
    </section>
  )
}
