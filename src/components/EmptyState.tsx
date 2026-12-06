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
        <svg width="34" height="34" viewBox="0 0 34 34" fill="none">
          <circle cx="17" cy="17" r="16" stroke="currentColor" strokeWidth="0.9" />
          <path d="M17 8v9l6 4" stroke="currentColor" strokeWidth="0.9" />
        </svg>
      </span>
      <h2 className="empty__title">{title}</h2>
      {message ? <p className="empty__msg">{message}</p> : null}
      {actionLabel && actionTo ? (
        <Link to={actionTo} className="btn btn--primary">
          {actionLabel}
        </Link>
      ) : null}
    </div>
  )
}
