import { useCallback, useState } from 'react'
import {
  createSubmission,
  getErrorMessage,
  getMySubmissions,
  resubmitSubmission,
} from '../api/submissionApi.js'
import Alert from '../components/Alert.jsx'
import EmptyState from '../components/EmptyState.jsx'
import FilterTabs from '../components/FilterTabs.jsx'
import Modal from '../components/Modal.jsx'
import Spinner from '../components/Spinner.jsx'
import StatsBar from '../components/StatsBar.jsx'
import SubmissionCard from '../components/SubmissionCard.jsx'
import SubmissionForm from '../components/SubmissionForm.jsx'
import { useAuth } from '../context/useAuth.js'
import { useSubmissions } from '../hooks/useSubmissions.js'
import { MAX_RESUBMISSIONS, STATUS_LABELS } from '../utils/submissions.js'

// A rejection the form cannot fix (limit reached, already resubmitted, gone):
// anything the server answered that is not a per-field validation error.
const isFinalRejection = (error) => Boolean(error.response) && !error.response.data?.errors

export default function ContributorDashboard() {
  const { user } = useAuth()
  const [status, setStatus] = useState('')
  const { all, list, loading, error, hasData, reload } = useSubmissions(getMySubmissions, status)
  // null, { mode: 'create' } or { mode: 'resubmit', submission }
  const [dialog, setDialog] = useState(null)
  const [notice, setNotice] = useState(null)

  const closeDialog = useCallback(() => setDialog(null), [])

  const openDialog = (next) => {
    setNotice(null)
    setDialog(next)
  }

  const handleCreate = async (data) => {
    await createSubmission(data)
    setDialog(null)
    setNotice({ type: 'success', text: 'Submission created. It is now waiting for review.' })
    reload()
  }

  const handleResubmit = async (data) => {
    try {
      await resubmitSubmission(dialog.submission.id, data)
    } catch (err) {
      if (!isFinalRejection(err)) throw err
      // The submission changed or hit the limit: show why and load its real state.
      setDialog(null)
      setNotice({ type: 'error', text: getErrorMessage(err) })
      reload()
      return
    }
    setDialog(null)
    setNotice({ type: 'success', text: 'Submission resubmitted. It is now waiting for review.' })
    reload()
  }

  const renderActions = (submission) => {
    if (submission.canResubmit) {
      return (
        <div className="card-actions">
          <button
            type="button"
            className="button"
            onClick={() => openDialog({ mode: 'resubmit', submission })}
          >
            Resubmit
          </button>
        </div>
      )
    }
    if (submission.status === 'REJECTED') {
      return (
        <p className="limit-notice">
          Resubmission limit reached ({MAX_RESUBMISSIONS} of {MAX_RESUBMISSIONS} used). This entry
          can no longer be resubmitted.
        </p>
      )
    }
    return null
  }

  const renderList = () => {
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
    if (list.length === 0) {
      if (status) {
        return <EmptyState message={`No ${STATUS_LABELS[status].toLowerCase()} submissions.`} />
      }
      return (
        <EmptyState message="No submissions yet — create your first one">
          <button type="button" className="button" onClick={() => openDialog({ mode: 'create' })}>
            New submission
          </button>
        </EmptyState>
      )
    }
    return (
      <div className="submission-list" aria-busy={loading}>
        {list.map((submission) => (
          <SubmissionCard
            key={submission.id}
            submission={submission}
            actions={renderActions(submission)}
          />
        ))}
      </div>
    )
  }

  return (
    <section>
      <div className="page-header">
        <div>
          <h1>My submissions</h1>
          <p className="muted">Welcome, {user.name}</p>
        </div>
        <button type="button" className="button" onClick={() => openDialog({ mode: 'create' })}>
          New submission
        </button>
      </div>
      {notice && (
        <Alert type={notice.type} onDismiss={() => setNotice(null)}>
          {notice.text}
        </Alert>
      )}
      <StatsBar submissions={all} />
      <FilterTabs value={status} onChange={setStatus} />
      {renderList()}

      {dialog?.mode === 'create' && (
        <Modal title="New submission" onClose={closeDialog}>
          <SubmissionForm mode="create" onSubmit={handleCreate} onCancel={closeDialog} />
        </Modal>
      )}
      {dialog?.mode === 'resubmit' && (
        <Modal title="Resubmit submission" onClose={closeDialog}>
          <p className="muted modal-intro">
            This will be resubmission {dialog.submission.resubmissionCount + 1} of{' '}
            {dialog.submission.maxResubmissions}.
          </p>
          <SubmissionForm
            mode="resubmit"
            submission={dialog.submission}
            onSubmit={handleResubmit}
            onCancel={closeDialog}
          />
        </Modal>
      )}
    </section>
  )
}
