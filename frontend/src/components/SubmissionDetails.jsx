import { useEffect, useState } from 'react'
import { getErrorMessage, getSubmission } from '../api/submissionApi.js'
import { formatDate } from '../utils/format.js'
import { currentVersion } from '../utils/submissions.js'
import Alert from './Alert.jsx'
import HistoryTimeline from './HistoryTimeline.jsx'
import ResubmissionCounter from './ResubmissionCounter.jsx'
import Spinner from './Spinner.jsx'
import StatusBadge from './StatusBadge.jsx'

// Loads one submission fresh from the API, so the details are never stale.
export default function SubmissionDetails({ id }) {
  const [state, setState] = useState({ submission: null, error: '' })

  useEffect(() => {
    let ignore = false
    getSubmission(id)
      .then((submission) => {
        if (!ignore) setState({ submission, error: '' })
      })
      .catch((error) => {
        if (!ignore) setState({ submission: null, error: getErrorMessage(error) })
      })
    return () => {
      ignore = true
    }
  }, [id])

  if (state.error) return <Alert>{state.error}</Alert>
  if (!state.submission) return <Spinner label="Loading details..." />

  const { submission } = state
  return (
    <div className="details">
      <div className="details-head">
        <h3>{submission.title}</h3>
        <StatusBadge status={submission.status} />
      </div>
      <dl className="details-grid">
        <dt>Contributor</dt>
        <dd>
          {submission.contributor?.name ?? 'Unknown'}
          {submission.contributor?.email && (
            <span className="muted"> ({submission.contributor.email})</span>
          )}
        </dd>
        <dt>Category</dt>
        <dd>{submission.category || '—'}</dd>
        <dt>Version</dt>
        <dd>v{currentVersion(submission)}</dd>
        <dt>Submitted</dt>
        <dd>{formatDate(submission.createdAt)}</dd>
        <dt>Reviewed by</dt>
        <dd>
          {submission.reviewedBy
            ? `${submission.reviewedBy.name}, ${formatDate(submission.reviewedAt)}`
            : '—'}
        </dd>
      </dl>
      <h4>Description</h4>
      <p className="details-description">{submission.description}</p>
      <ResubmissionCounter used={submission.resubmissionCount} max={submission.maxResubmissions} />
      <h4>History</h4>
      <HistoryTimeline history={submission.history} />
    </div>
  )
}
