import { Code, FlaskConical, Palette } from 'lucide-react'
import { MAX_RESUBMISSIONS } from '../utils/submissions.js'
import StatusBadge from './StatusBadge.jsx'

const ITEMS = [
  { title: 'Quarterly report', category: 'Research', icon: FlaskConical, status: 'PENDING', used: 1 },
  { title: 'Design brief', category: 'Design', icon: Palette, status: 'APPROVED' },
  {
    title: 'API spec',
    category: 'Engineering',
    icon: Code,
    status: 'REJECTED',
    comment: 'Please add the error codes for each endpoint.',
  },
]

// A small picture of the dashboard. Decoration only: hidden from assistive
// technology and not interactive.
export default function AuthPreview() {
  return (
    <div className="auth-preview" aria-hidden="true" inert>
      {ITEMS.map((item) => (
        <div key={item.title} className="preview-card">
          <div className="preview-head">
            <p className="preview-title">{item.title}</p>
            <StatusBadge status={item.status} />
          </div>
          <p className="preview-meta">
            <item.icon size={16} />
            {item.category}
          </p>
          {item.used && (
            <>
              <p className="preview-used">
                Resubmissions used: {item.used} / {MAX_RESUBMISSIONS}
              </p>
              <div className="preview-bar">
                <span style={{ width: `${(item.used / MAX_RESUBMISSIONS) * 100}%` }} />
              </div>
            </>
          )}
          {item.comment && <p className="preview-comment">“{item.comment}”</p>}
        </div>
      ))}
    </div>
  )
}
