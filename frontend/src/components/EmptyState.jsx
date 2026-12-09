import EmptyIllustration from './illustrations/EmptyIllustration.jsx'

// `variant` picks the illustration's badge: empty, done, filter or search.
export default function EmptyState({ title, message, variant = 'empty', children }) {
  return (
    <div className="empty-state">
      <EmptyIllustration variant={variant} />
      {title && <h2 className="empty-title">{title}</h2>}
      {message && <p>{message}</p>}
      {children && <div className="empty-actions">{children}</div>}
    </div>
  )
}
