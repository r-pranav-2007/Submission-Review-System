import { CalendarDays, ChevronDown, History, Tag } from 'lucide-react'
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
    <article className={`submission-card submission-card-${status.toLowerCase()}`}>
      <div className="submission-card-head">
        <h3>{title}</h3>
        <StatusBadge status={status} />
      </div>
      <p className="submission-meta">
        {category && (
          <span className="category">
            <Tag size={14} aria-hidden="true" />
            {category}
          </span>
        )}
        <span>
          <CalendarDays size={14} aria-hidden="true" />
          Submitted {formatDate(submission.createdAt)}
        </span>
        <span>
          <History size={14} aria-hidden="true" />
          Updated {formatDate(submission.updatedAt)}
        </span>
      </p>
      <ResubmissionCounter used={submission.resubmissionCount} max={submission.maxResubmissions} />
      {reviewComment && (
        <p className={`review-comment${status === 'REJECTED' ? ' review-comment-rejected' : ''}`}>
          <span className="review-comment-label">Reviewer comment:</span> {reviewComment}
        </p>
      )}
      <div className="submission-card-foot">
        {actions}
        <button
          type="button"
          className="link-button"
          aria-expanded={showHistory}
          aria-controls={historyId}
          onClick={() => setShowHistory((value) => !value)}
        >
          {showHistory ? 'Hide history' : 'View history'}
          <ChevronDown size={16} aria-hidden="true" className="chevron" />
        </button>
      </div>
      {showHistory && (
        <div id={historyId} className="submission-history">
          <HistoryTimeline history={submission.history} />
        </div>
      )}
    </article>
  )
}
