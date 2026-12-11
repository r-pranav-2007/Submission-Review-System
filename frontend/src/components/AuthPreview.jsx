import ResubmissionCounter from './ResubmissionCounter.jsx'
import StatusBadge from './StatusBadge.jsx'

const ITEMS = [
  { title: 'Quarterly report', category: 'Research', status: 'PENDING', resubmissions: 1 },
  { title: 'Design brief', category: 'Design', status: 'APPROVED' },
  {
    title: 'API spec',
    category: 'Engineering',
    status: 'REJECTED',
    comment: 'Please add the error codes for each endpoint.',
  },
]

// A small picture of the dashboard, made of the app's own pieces. Decoration
// only: hidden from assistive technology and not interactive.
export default function AuthPreview() {
  return (
    <div className="auth-preview" aria-hidden="true" inert>
      {ITEMS.map((item) => (
        <div
          key={item.title}
          className={`preview-card submission-card submission-card-${item.status.toLowerCase()}`}
        >
          <div className="preview-head">
            <div>
              <p className="preview-title">{item.title}</p>
              <p className="preview-meta">{item.category}</p>
            </div>
            <StatusBadge status={item.status} />
          </div>
          {item.resubmissions && <ResubmissionCounter used={item.resubmissions} />}
          {item.comment && (
            <p className="review-comment review-comment-rejected">“{item.comment}”</p>
          )}
        </div>
      ))}
    </div>
  )
}
