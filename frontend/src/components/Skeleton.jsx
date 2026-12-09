// Placeholders shaped like the content that is loading. The wrapper is the
// only thing announced; the shapes are hidden from assistive technology.
function Loading({ label, children, className }) {
  return (
    <div className={className} role="status" aria-live="polite">
      <span className="sr-only">{label}</span>
      <div aria-hidden="true">{children}</div>
    </div>
  )
}

const Line = ({ width, height = '0.75rem' }) => (
  <span className="skeleton" style={{ width, height }} />
)

export function SkeletonCards({ count = 3, label = 'Loading submissions…' }) {
  return (
    <Loading label={label} className="skeleton-list">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="skeleton-card">
          <div className="skeleton-row">
            <Line width="45%" height="1.1rem" />
            <Line width="5rem" height="1.4rem" />
          </div>
          <Line width="70%" />
          <Line width="35%" height="0.5rem" />
        </div>
      ))}
    </Loading>
  )
}

export function SkeletonTable({ rows = 4, label = 'Loading submissions…' }) {
  return (
    <Loading label={label} className="skeleton-table">
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="skeleton-table-row">
          <Line width="80%" />
          <Line width="60%" />
          <Line width="4.5rem" height="1.4rem" />
          <Line width="70%" />
          <Line width="9rem" height="1.8rem" />
        </div>
      ))}
    </Loading>
  )
}

export function SkeletonDetails({ label = 'Loading details…' }) {
  return (
    <Loading label={label} className="skeleton-details">
      <div className="skeleton-row">
        <Line width="55%" height="1.2rem" />
        <Line width="5rem" height="1.4rem" />
      </div>
      <Line width="40%" />
      <Line width="65%" />
      <Line width="90%" />
      <Line width="80%" />
    </Loading>
  )
}
