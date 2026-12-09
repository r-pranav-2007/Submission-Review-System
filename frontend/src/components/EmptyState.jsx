import EmptyIllustration from './illustrations/EmptyIllustration.jsx'

// `variant` picks the illustration's badge: empty, done, filter or search.
// `headingTag` is h2 inside a page, h1 when the empty state is the page.
export default function EmptyState({
  title,
  message,
  variant = 'empty',
  headingTag: Heading = 'h2',
  children,
}) {
  return (
    <div className="empty-state">
      <EmptyIllustration variant={variant} />
      {title && <Heading className="empty-title">{title}</Heading>}
      {message && <p>{message}</p>}
      {children && <div className="empty-actions">{children}</div>}
    </div>
  )
}
