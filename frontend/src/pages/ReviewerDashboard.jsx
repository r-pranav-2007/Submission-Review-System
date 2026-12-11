import { Check, Eye, X } from 'lucide-react'
import { useCallback, useState } from 'react'
import { toast } from 'sonner'
import { getAllSubmissions, getErrorMessage, reviewSubmission } from '../api/submissionApi.js'
import Alert from '../components/Alert.jsx'
import EmptyState from '../components/EmptyState.jsx'
import FilterTabs from '../components/FilterTabs.jsx'
import Greeting from '../components/Greeting.jsx'
import ListToolbar from '../components/ListToolbar.jsx'
import Modal from '../components/Modal.jsx'
import PageHeader from '../components/PageHeader.jsx'
import ResultCount from '../components/ResultCount.jsx'
import ReviewForm from '../components/ReviewForm.jsx'
import ResubmissionCounter from '../components/ResubmissionCounter.jsx'
import { SkeletonTable } from '../components/Skeleton.jsx'
import StatsBar from '../components/StatsBar.jsx'
import StatusBadge from '../components/StatusBadge.jsx'
import StatusDonut from '../components/StatusDonut.jsx'
import SubmissionDetails from '../components/SubmissionDetails.jsx'
import { useAuth } from '../context/useAuth.js'
import { useListQuery } from '../hooks/useListQuery.js'
import { useSubmissions } from '../hooks/useSubmissions.js'
import { celebrate } from '../utils/celebrate.js'
import { formatDay, formatTime } from '../utils/format.js'
import { currentVersion, isFinalRejection, STATUS_LABELS } from '../utils/submissions.js'
import { usePageTitle } from '../hooks/usePageTitle.js'

const emptyContent = (status) => {
  if (status === 'PENDING') {
    return { variant: 'done', title: 'All caught up', message: 'No submissions are waiting for review.' }
  }
  if (status) {
    return {
      variant: 'filter',
      title: `No ${STATUS_LABELS[status].toLowerCase()} submissions`,
      message: 'Try another filter, or view all submissions.',
    }
  }
  return { variant: 'empty', title: 'No submissions yet', message: 'Entries from contributors will appear here.' }
}

const SEARCH_FIELDS = [(s) => s.title, (s) => s.contributor?.name, (s) => s.contributor?.email]
const SORT_KEYS = ['newest', 'oldest', 'title', 'resubmitted']

const STALE_MESSAGE = 'This submission changed since you loaded it. The list has been refreshed.'
const noop = () => {}

export default function ReviewerDashboard() {
  usePageTitle('Review submissions')
  const { user } = useAuth()
  const [status, setStatus] = useState('PENDING')
  const { all, list, loading, error, hasData, reload } = useSubmissions(getAllSubmissions, status)
  const listQuery = useListQuery(list, SEARCH_FIELDS)
  const { results, query, clearSearch } = listQuery
  const [viewing, setViewing] = useState(null)
  // null or { submission, decision }
  const [review, setReview] = useState(null)
  const [reviewing, setReviewing] = useState(false)
  // No new action may start while a review is sending or the list is refreshing.
  const actionsDisabled = reviewing || loading

  const closeDetails = useCallback(() => setViewing(null), [])
  const closeReview = useCallback(() => setReview(null), [])

  const openReview = (submission, decision) => setReview({ submission, decision })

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
      if (err.response.status === 409) toast.warning(STALE_MESSAGE)
      else toast.error(getErrorMessage(err))
      reload()
      return
    }
    setReviewing(false)
    setReview(null)
    toast.success(`"${submission.title}" was ${decision === 'APPROVED' ? 'approved' : 'rejected'}.`)
    if (decision === 'APPROVED') celebrate()
    reload()
  }

  const renderTable = () => {
    if (loading && !hasData) return <SkeletonTable />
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
    if (list.length === 0) {
      return (
        <EmptyState {...emptyContent(status)}>
          {status && (
            <button type="button" className="button button-secondary" onClick={() => setStatus('')}>
              View all submissions
            </button>
          )}
        </EmptyState>
      )
    }

    if (results.length === 0) {
      return (
        <EmptyState
          variant="search"
          title={`No results for “${query}”`}
          message="Check the spelling, or search for another title, contributor name or email."
        >
          <button type="button" className="button button-secondary" onClick={clearSearch}>
            Clear search
          </button>
        </EmptyState>
      )
    }

    return (
      <div className="table-wrap" aria-busy={loading}>
        <table className="review-table">
          <thead>
            <tr>
              <th scope="col">Title</th>
              <th scope="col">Contributor</th>
              <th scope="col">Status</th>
              <th scope="col">Submitted</th>
              <th scope="col">Actions</th>
            </tr>
          </thead>
          <tbody>
            {results.map((submission) => (
              <tr key={submission.id}>
                <td data-label="Title" className="cell-title">
                  <span className="cell-title-text">{submission.title}</span>
                  <span className="cell-title-meta">
                    <span className="version-tag">v{currentVersion(submission)}</span>
                    <ResubmissionCounter
                      used={submission.resubmissionCount}
                      max={submission.maxResubmissions}
                      compact
                    />
                  </span>
                </td>
                <td data-label="Contributor">
                  {/* One wrapper, so name and email stay together in the value column on mobile. */}
                  <div className="contributor">
                    <span className="contributor-name">{submission.contributor?.name ?? 'Unknown'}</span>
                    <span className="contributor-email">{submission.contributor?.email}</span>
                  </div>
                </td>
                <td data-label="Status">
                  <div className="cell-status">
                    <StatusBadge status={submission.status} />
                    {submission.reviewedBy?.name && (
                      <span className="reviewed-by">by {submission.reviewedBy.name}</span>
                    )}
                  </div>
                </td>
                <td data-label="Submitted">
                  <time dateTime={submission.createdAt} className="cell-date">
                    <span>{formatDay(submission.createdAt)}</span>
                    <span className="muted">{formatTime(submission.createdAt)}</span>
                  </time>
                </td>
                <td data-label="Actions" className="cell-actions">
                  <div className="row-actions">
                    <button
                      type="button"
                      className="button button-secondary button-small"
                      onClick={() => setViewing(submission)}
                    >
                      <Eye size={15} aria-hidden="true" />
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
                          <Check size={15} aria-hidden="true" />
                          Approve
                        </button>
                        <button
                          type="button"
                          className="button button-reject button-small"
                          disabled={actionsDisabled}
                          onClick={() => openReview(submission, 'REJECTED')}
                        >
                          <X size={15} aria-hidden="true" />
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
    <section className="dashboard">
      <PageHeader
        title={<Greeting name={user.name} />}
        subtitle={
          <>
            <strong className="page-name">Review submissions.</strong> Approve or reject entries
            waiting for review.
          </>
        }
      />
      <div className="overview">
        <StatsBar submissions={all} />
        <StatusDonut submissions={all} />
      </div>
      <div className="list-head">
        <div className="list-controls">
          <FilterTabs value={status} onChange={setStatus} />
          <ListToolbar
            listQuery={listQuery}
            placeholder="Search by title, name or email"
            sortKeys={SORT_KEYS}
          />
        </div>
        <ResultCount shown={results.length} total={list.length} visible={hasData && list.length > 0} />
      </div>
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
