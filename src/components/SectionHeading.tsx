import { Link } from 'react-router-dom'
import Reveal from './Reveal'

interface SectionHeadingProps {
  eyebrow: string
  title: string
  description?: string
  align?: 'left' | 'center'
  linkLabel?: string
  linkTo?: string
}

export default function SectionHeading({
  eyebrow,
  title,
  description,
  align = 'left',
  linkLabel,
  linkTo,
}: SectionHeadingProps) {
  const center = align === 'center'
  return (
    <div className={`shead ${center ? 'shead--center' : ''}`.trim()}>
      <div className="shead__top">
        <div>
          <Reveal>
            <p className="eyebrow">{eyebrow}</p>
          </Reveal>
          <Reveal delay={70}>
            <h2 className="shead__title">{title}</h2>
          </Reveal>
        </div>
        {linkLabel && linkTo ? (
          <Reveal delay={120}>
            <Link to={linkTo} className="link-arrow shead__link">
              {linkLabel}
            </Link>
          </Reveal>
        ) : null}
      </div>
      {description ? (
        <Reveal delay={140}>
          <p className="shead__desc">{description}</p>
        </Reveal>
      ) : null}
    </div>
  )
}
