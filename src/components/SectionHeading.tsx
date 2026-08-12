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
      <Reveal>
        <p className="eyebrow">{eyebrow}</p>
      </Reveal>
      <Reveal delay={80}>
        <h2 className="shead__title">{title}</h2>
      </Reveal>
      {description ? (
        <Reveal delay={150}>
          <p className="shead__desc">{description}</p>
        </Reveal>
      ) : null}
      {linkLabel && linkTo ? (
        <Reveal delay={200}>
          <Link to={linkTo} className="link-underline shead__link">
            {linkLabel}
          </Link>
        </Reveal>
      ) : null}
    </div>
  )
}
