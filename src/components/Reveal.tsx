import { useEffect, useRef, useState, type ReactNode } from 'react'

interface RevealProps {
  children: ReactNode
  className?: string
  /** Inline transition delay in milliseconds (overrides stagger). */
  delay?: number
  /** IntersectionObserver threshold. */
  threshold?: number
  /** Animate every time it enters the viewport, not just once. */
  repeat?: boolean
}

/**
 * Lightweight scroll-reveal wrapper built on IntersectionObserver.
 * Adds the `.reveal` / `.is-visible` classes defined in index.css.
 * Respects prefers-reduced-motion via CSS.
 */
export default function Reveal({
  children,
  className = '',
  delay,
  threshold = 0.15,
  repeat = false,
}: RevealProps) {
  const ref = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return

    // Fallback for environments without IntersectionObserver.
    if (typeof IntersectionObserver === 'undefined') {
      setVisible(true)
      return
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setVisible(true)
            if (!repeat) observer.unobserve(entry.target)
          } else if (repeat) {
            setVisible(false)
          }
        })
      },
      { threshold, rootMargin: '0px 0px -8% 0px' },
    )

    observer.observe(el)
    return () => observer.disconnect()
  }, [threshold, repeat])

  return (
    <div
      ref={ref}
      className={`reveal ${visible ? 'is-visible' : ''} ${className}`.trim()}
      style={delay ? { transitionDelay: `${delay}ms` } : undefined}
    >
      {children}
    </div>
  )
}
