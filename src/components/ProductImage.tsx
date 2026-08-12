import { useState, type ImgHTMLAttributes, type ReactNode } from 'react'
import { hasPhoto } from '../data/images'

type Status = 'loading' | 'loaded' | 'error'

interface ProductImageProps extends Omit<ImgHTMLAttributes<HTMLImageElement>, 'onLoad' | 'onError'> {
  src: string
  alt: string
  /** Render with native eager loading instead of lazy. */
  eager?: boolean
  /** Custom node shown when the image fails to load (e.g. on-brand art). */
  fallback?: ReactNode
}

/**
 * Image element with a skeleton shimmer while loading and a graceful fallback
 * if the source fails. The <img> fills its parent, so the parent should be
 * `position: relative` with a defined size / aspect-ratio.
 *
 * If a real photo later becomes available at `src`, it is shown automatically;
 * otherwise the supplied `fallback` art is displayed.
 */
export default function ProductImage({ src, alt, eager, fallback, className = '', ...rest }: ProductImageProps) {
  // Skip the network request entirely when no real photo is registered, so the
  // on-brand art is shown instantly without producing console 404s.
  const [status, setStatus] = useState<Status>(() => (hasPhoto(src) ? 'loading' : 'error'))

  if (status === 'error') {
    return (
      <>
        {fallback ?? (
          <div className={`pimg pimg--fallback ${className}`.trim()} role="img" aria-label={alt}>
            <span className="pimg__fallback-mark" aria-hidden="true">
              <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
                <path d="M11 1 L21 11 L11 21 L1 11 Z" stroke="currentColor" strokeWidth="1" />
              </svg>
            </span>
            <span className="pimg__fallback-text">SOVRANO</span>
          </div>
        )}
      </>
    )
  }

  return (
    <>
      <img
        {...rest}
        src={src}
        alt={alt}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        onLoad={() => setStatus('loaded')}
        onError={() => setStatus('error')}
        className={`pimg ${status === 'loaded' ? 'pimg--loaded' : ''} ${className}`.trim()}
      />
      {status === 'loading' ? <span className="pimg__skeleton" aria-hidden="true" /> : null}
    </>
  )
}
