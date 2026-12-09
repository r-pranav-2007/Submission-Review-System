import { useId, useState } from 'react'
import { formatDate } from '../utils/format.js'
import HistoryTimeline from './HistoryTimeline.jsx'
import ResubmissionCounter from './ResubmissionCounter.jsx'
import StatusBadge from './StatusBadge.jsx'

// One of the contributor's own submissions. `actions` holds the buttons for it.
export default function SubmissionCard({ submission, actions }) {
  const [showHistory, setShowHistory] = useState(false)
  const historyId = useId()
  const { title, category, status, reviewComment } = submission

  return (
    <article className="submission-card">
      <div className="submission-card-head">
        <h3>{title}</h3>
        <StatusBadge status={status} />
      </div>
      <p className="submission-meta">
        {category && <span className="category">{category}</span>}
        <span>Submitted {formatDate(submission.createdAt)}</span>
        <span>Updated {formatDate(submission.updatedAt)}</span>
      </p>
      <ResubmissionCounter used={submission.resubmissionCount} max={submission.maxResubmissions} />
      {reviewComment && (
        <p className={`review-comment${status === 'REJECTED' ? ' review-comment-rejected' : ''}`}>
          <span className="review-comment-label">Reviewer comment:</span> {reviewComment}
        </p>
      )}
      {actions}
      <button
        type="button"
        className="link-button"
        aria-expanded={showHistory}
        aria-controls={historyId}
        onClick={() => setShowHistory((value) => !value)}
      >
        {showHistory ? 'Hide history' : 'View history'}
      </button>
      {showHistory && (
        <div id={historyId} className="submission-history">
          <HistoryTimeline history={submission.history} />
        </div>
      )}
    </article>
  )
}
