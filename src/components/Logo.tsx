interface LogoProps {
  /** Optional tiny tagline shown beneath the wordmark (e.g. in the footer). */
  subtitle?: string
  className?: string
}

/**
 * SOVRANO wordmark.
 *
 * A refined, widely-tracked serif wordmark — the language of a fashion maison —
 * paired with a bespoke vector accent (thin rule + diamond) that is drawn in SVG
 * so it renders crisply at any size and never depends on a font being loaded.
 * No crowns, shields, or generic icons.
 */
export default function Logo({ subtitle, className = '' }: LogoProps) {
  return (
    <span className={`logo ${className}`.trim()}>
      <span className="logo__word" aria-label="SOVRANO">
        SOVRANO
      </span>
      <span className="logo__mark" aria-hidden="true">
        <svg width="28" height="6" viewBox="0 0 28 6" fill="none">
          <line x1="0" y1="3" x2="10" y2="3" stroke="currentColor" strokeWidth="1" />
          <path d="M14 0.4 L16.6 3 L14 5.6 L11.4 3 Z" fill="currentColor" />
          <line x1="18" y1="3" x2="28" y2="3" stroke="currentColor" strokeWidth="1" />
        </svg>
      </span>
      {subtitle ? <span className="logo__sub">{subtitle}</span> : null}
    </span>
  )
}
