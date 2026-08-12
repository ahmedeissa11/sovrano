import { Link } from 'react-router-dom'

interface EmptyStateProps {
  title: string
  message?: string
  actionLabel?: string
  actionTo?: string
}

/** Polished on-brand empty / not-found state. */
export default function EmptyState({ title, message, actionLabel, actionTo }: EmptyStateProps) {
  return (
    <div className="empty">
      <span className="empty__mark" aria-hidden="true">
        <svg width="40" height="40" viewBox="0 0 40 40" fill="none">
          <path d="M20 2 L38 20 L20 38 L2 20 Z" stroke="currentColor" strokeWidth="1" />
        </svg>
      </span>
      <h2 className="empty__title">{title}</h2>
      {message ? <p className="empty__msg">{message}</p> : null}
      {actionLabel && actionTo ? (
        <Link to={actionTo} className="btn btn--ghost">
          {actionLabel}
        </Link>
      ) : null}
    </div>
  )
}
