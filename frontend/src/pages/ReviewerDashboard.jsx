import { useCallback, useState } from 'react'
import { getAllSubmissions } from '../api/submissionApi.js'
import Alert from '../components/Alert.jsx'
import EmptyState from '../components/EmptyState.jsx'
import FilterTabs from '../components/FilterTabs.jsx'
import Modal from '../components/Modal.jsx'
import Spinner from '../components/Spinner.jsx'
import StatsBar from '../components/StatsBar.jsx'
import StatusBadge from '../components/StatusBadge.jsx'
import SubmissionDetails from '../components/SubmissionDetails.jsx'
import { useAuth } from '../context/useAuth.js'
import { useSubmissions } from '../hooks/useSubmissions.js'
import { formatDate } from '../utils/format.js'
import { currentVersion, STATUS_LABELS } from '../utils/submissions.js'

const emptyMessage = (status) => {
  if (status === 'PENDING') return 'No pending submissions 🎉'
  if (status) return `No ${STATUS_LABELS[status].toLowerCase()} submissions.`
  return 'No submissions yet.'
}

export default function ReviewerDashboard() {
  const { user } = useAuth()
  const [status, setStatus] = useState('PENDING')
  const { all, list, loading, error, hasData, reload } = useSubmissions(getAllSubmissions, status)
  const [viewing, setViewing] = useState(null)

  const closeDetails = useCallback(() => setViewing(null), [])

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
                  <span className="contributor-name">{submission.contributor?.name ?? 'Unknown'}</span>
                  <span className="contributor-email">{submission.contributor?.email}</span>
                </td>
                <td data-label="Version">v{currentVersion(submission)}</td>
                <td data-label="Status">
                  <StatusBadge status={submission.status} />
                </td>
                <td data-label="Submitted">{formatDate(submission.createdAt)}</td>
                <td data-label="Reviewed by">{submission.reviewedBy?.name ?? '—'}</td>
                <td data-label="Actions">
                  <div className="row-actions">
                    <button
                      type="button"
                      className="button button-secondary button-small"
                      onClick={() => setViewing(submission)}
                    >
                      View
                    </button>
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
      <div className="page-header">
        <div>
          <h1>Review submissions</h1>
          <p className="muted">Welcome, {user.name}</p>
        </div>
      </div>
      <StatsBar submissions={all} />
      <FilterTabs value={status} onChange={setStatus} />
      {renderTable()}

      {viewing && (
        <Modal title="Submission details" onClose={closeDetails}>
          <SubmissionDetails id={viewing.id} />
        </Modal>
      )}
    </section>
  )
}
