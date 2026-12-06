interface LogoProps {
  /** Optional tiny tagline shown beneath the wordmark (e.g. in the footer). */
  subtitle?: string
  className?: string
  /** Use the light wordmark on dark surfaces. */
  onDark?: boolean
}

/**
 * WAQT wordmark.
 *
 * A widely-tracked display-serif wordmark with a hairline rule beneath it —
 * the language of a watch house rather than a retail brand. No icons, no
 * shields, nothing generic.
 */
export default function Logo({ subtitle, className = '', onDark = false }: LogoProps) {
  return (
    <span className={`logo ${onDark ? 'logo--on-dark' : ''} ${className}`.trim()}>
      <span className="logo__word" aria-label="WAQT">
        WAQT
      </span>
      <span className="logo__rule" aria-hidden="true" />
      {subtitle ? <span className="logo__sub">{subtitle}</span> : null}
    </span>
  )
}
