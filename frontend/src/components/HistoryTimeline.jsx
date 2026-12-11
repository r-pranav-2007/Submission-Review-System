import { formatDate } from '../utils/format.js'
import StatusBadge from './StatusBadge.jsx'

// Every attempt of a submission, newest first. Each dot has its status colour.
export default function HistoryTimeline({ history = [] }) {
  if (history.length === 0) return <p className="muted">No history yet.</p>

  const versions = [...history].sort((a, b) => b.version - a.version)

  return (
    <ol className="timeline">
      {versions.map((entry, index) => (
        <li
          key={entry.version}
          className={`timeline-item timeline-${entry.status?.toLowerCase() ?? 'pending'}`}
          style={{ '--i': index }}
        >
          <div className="timeline-head">
            <strong>Version {entry.version}</strong>
            <StatusBadge status={entry.status} />
            <span className="muted timeline-date">{formatDate(entry.submittedAt)}</span>
          </div>
          <p className="timeline-title">{entry.title}</p>
          {entry.reviewComment && (
            <p className={`review-comment${entry.status === 'REJECTED' ? ' review-comment-rejected' : ''}`}>
              <span className="review-comment-label">Reviewer comment:</span> {entry.reviewComment}
            </p>
          )}
        </li>
      ))}
    </ol>
  )
}
