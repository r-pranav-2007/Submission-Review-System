import { useCallback, useState } from 'react'
import { getAllSubmissions, getErrorMessage, reviewSubmission } from '../api/submissionApi.js'
import Alert from '../components/Alert.jsx'
import EmptyState from '../components/EmptyState.jsx'
import FilterTabs from '../components/FilterTabs.jsx'
import Modal from '../components/Modal.jsx'
import PageHeader from '../components/PageHeader.jsx'
import ReviewForm from '../components/ReviewForm.jsx'
import Spinner from '../components/Spinner.jsx'
import StatsBar from '../components/StatsBar.jsx'
import StatusBadge from '../components/StatusBadge.jsx'
import SubmissionDetails from '../components/SubmissionDetails.jsx'
import { useAuth } from '../context/useAuth.js'
import { useSubmissions } from '../hooks/useSubmissions.js'
import { formatDate } from '../utils/format.js'
import { currentVersion, isFinalRejection, STATUS_LABELS } from '../utils/submissions.js'
import { usePageTitle } from '../hooks/usePageTitle.js'

const emptyMessage = (status) => {
  if (status === 'PENDING') return 'No pending submissions 🎉'
  if (status) return `No ${STATUS_LABELS[status].toLowerCase()} submissions.`
  return 'No submissions yet.'
}

const STALE_MESSAGE = 'This submission changed since you loaded it. The list has been refreshed.'
const noop = () => {}

export default function ReviewerDashboard() {
  usePageTitle('Review submissions')
  const { user } = useAuth()
  const [status, setStatus] = useState('PENDING')
  const { all, list, loading, error, hasData, reload } = useSubmissions(getAllSubmissions, status)
  const [viewing, setViewing] = useState(null)
  // null or { submission, decision }
  const [review, setReview] = useState(null)
  const [reviewing, setReviewing] = useState(false)
  const [notice, setNotice] = useState(null)
  // No new action may start while a review is sending or the list is refreshing.
  const actionsDisabled = reviewing || loading

  const closeDetails = useCallback(() => setViewing(null), [])
  const closeReview = useCallback(() => setReview(null), [])

  const openReview = (submission, decision) => {
    setNotice(null)
    setReview({ submission, decision })
  }

  const handleReview = async (comment) => {
    const { submission, decision } = review
    setReviewing(true)
    try {
      await reviewSubmission(submission.id, {
        decision,
        comment: comment || undefined,
        // The attempt this reviewer saw; the backend answers 409 if it is outdated.
        version: currentVersion(submission),
      })
    } catch (err) {
      setReviewing(false)
      if (!isFinalRejection(err)) throw err
      // Stale or already reviewed: say why and show what the backend now holds.
      setReview(null)
      setNotice({
        type: 'error',
        text: err.response.status === 409 ? STALE_MESSAGE : getErrorMessage(err),
      })
      reload()
      return
    }
    setReviewing(false)
    setReview(null)
    setNotice({
      type: 'success',
      text: `"${submission.title}" was ${decision === 'APPROVED' ? 'approved' : 'rejected'}.`,
    })
    reload()
  }

  const renderTable = () => {
    if (loading && !hasData) return <Spinner label="Loading submissions..." />
    if (error) {
      return (
        <Alert>
          {error}{' '}
          <button type="button" className="button button-secondary" onClick={reload}>
            Retry
          </button>
        </Alert>
      )
    }
    if (list.length === 0) return <EmptyState message={emptyMessage(status)} />

    return (
      <div className="table-wrap" aria-busy={loading}>
        <table className="review-table">
          <thead>
            <tr>
              <th scope="col">Title</th>
              <th scope="col">Contributor</th>
              <th scope="col">Version</th>
              <th scope="col">Status</th>
              <th scope="col">Submitted</th>
              <th scope="col">Reviewed by</th>
              <th scope="col">Actions</th>
            </tr>
          </thead>
          <tbody>
            {list.map((submission) => (
              <tr key={submission.id}>
                <td data-label="Title" className="cell-title">
                  {submission.title}
                </td>
                <td data-label="Contributor">
                  {/* One wrapper, so name and email stay together in the value column on mobile. */}
                  <div className="contributor">
                    <span className="contributor-name">{submission.contributor?.name ?? 'Unknown'}</span>
                    <span className="contributor-email">{submission.contributor?.email}</span>
                  </div>
                </td>
                <td data-label="Version">v{currentVersion(submission)}</td>
                <td data-label="Status">
                  <StatusBadge status={submission.status} />
                </td>
                <td data-label="Submitted">{formatDate(submission.createdAt)}</td>
                <td data-label="Reviewed by">{submission.reviewedBy?.name ?? '—'}</td>
                <td data-label="Actions" className="cell-actions">
                  <div className="row-actions">
                    <button
                      type="button"
                      className="button button-secondary button-small"
                      onClick={() => setViewing(submission)}
                    >
                      View
                    </button>
                    {submission.status === 'PENDING' && (
                      <>
                        <button
                          type="button"
                          className="button button-approve button-small"
                          disabled={actionsDisabled}
                          onClick={() => openReview(submission, 'APPROVED')}
                        >
                          Approve
                        </button>
                        <button
                          type="button"
                          className="button button-reject button-small"
                          disabled={actionsDisabled}
                          onClick={() => openReview(submission, 'REJECTED')}
                        >
                          Reject
                        </button>
                      </>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    )
  }

  return (
    <section>
      <PageHeader
        title="Review submissions"
        subtitle={`Welcome, ${user.name}. Approve or reject entries waiting for review.`}
      />
      {notice && (
        <Alert type={notice.type} onDismiss={() => setNotice(null)}>
          {notice.text}
        </Alert>
      )}
      <StatsBar submissions={all} />
      <FilterTabs value={status} onChange={setStatus} />
      {renderTable()}

      {viewing && (
        <Modal title="Submission details" onClose={closeDetails}>
          <SubmissionDetails id={viewing.id} />
        </Modal>
      )}
      {review && (
        <Modal
          title={review.decision === 'APPROVED' ? 'Approve submission' : 'Reject submission'}
          onClose={reviewing ? noop : closeReview}
        >
          <p className="modal-intro">
            <strong>{review.submission.title}</strong>{' '}
            <span className="muted">
              v{currentVersion(review.submission)} by {review.submission.contributor?.name ?? 'Unknown'}
            </span>
          </p>
          <ReviewForm decision={review.decision} onSubmit={handleReview} onCancel={closeReview} />
        </Modal>
      )}
    </section>
  )
}
