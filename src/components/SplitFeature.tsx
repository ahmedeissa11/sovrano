import { Link } from 'react-router-dom'
import Reveal from './Reveal'
import ProductImage from './ProductImage'
import BrandArt, { type ArtMode } from './BrandArt'

interface SplitFeatureProps {
  eyebrow: string
  title: string
  description: string
  image: string
  imageAlt: string
  ctaLabel: string
  ctaTo: string
  /** Flip image to the right on desktop for alternating rhythm. */
  flip?: boolean
  artMode?: ArtMode
}

/**
 * Large editorial category section: a tall image beside strong, minimal type.
 * Used for the two primary category experiences (Watches / Accessories).
 */
export default function SplitFeature({
  eyebrow,
  title,
  description,
  image,
  imageAlt,
  ctaLabel,
  ctaTo,
  flip = false,
  artMode = 'watch',
}: SplitFeatureProps) {
  return (
    <section className={`split ${flip ? 'split--flip' : ''}`}>
      <div className="split__media">
        <ProductImage
          src={image}
          alt={imageAlt}
          fallback={<BrandArt mode={artMode} seed={`${artMode}-split`} glow />}
        />
      </div>

      <div className="split__content">
        <Reveal>
          <p className="eyebrow">{eyebrow}</p>
        </Reveal>
        <Reveal delay={90}>
          <h2 className="split__title">{title}</h2>
        </Reveal>
        <Reveal delay={160}>
          <span className="separator" aria-hidden="true" />
        </Reveal>
        <Reveal delay={220}>
          <p className="split__desc">{description}</p>
        </Reveal>
        <Reveal delay={300}>
          <Link to={ctaTo} className="link-underline split__cta">
            {ctaLabel}
          </Link>
        </Reveal>
      </div>
    </section>
  )
}
