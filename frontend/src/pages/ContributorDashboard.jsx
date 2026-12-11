import { Plus, RotateCcw } from 'lucide-react'
import { useCallback, useState } from 'react'
import { toast } from 'sonner'
import {
  createSubmission,
  getErrorMessage,
  getMySubmissions,
  resubmitSubmission,
} from '../api/submissionApi.js'
import Alert from '../components/Alert.jsx'
import EmptyState from '../components/EmptyState.jsx'
import FilterTabs from '../components/FilterTabs.jsx'
import Greeting from '../components/Greeting.jsx'
import ListToolbar from '../components/ListToolbar.jsx'
import Modal from '../components/Modal.jsx'
import PageHeader from '../components/PageHeader.jsx'
import ResultCount from '../components/ResultCount.jsx'
import { SkeletonCards } from '../components/Skeleton.jsx'
import StatsBar from '../components/StatsBar.jsx'
import SubmissionCard from '../components/SubmissionCard.jsx'
import SubmissionForm from '../components/SubmissionForm.jsx'
import { useAuth } from '../context/useAuth.js'
import { useListQuery } from '../hooks/useListQuery.js'
import { useSubmissions } from '../hooks/useSubmissions.js'
import { celebrate } from '../utils/celebrate.js'
import { isFinalRejection, MAX_RESUBMISSIONS, STATUS_LABELS } from '../utils/submissions.js'
import { usePageTitle } from '../hooks/usePageTitle.js'

const SEARCH_FIELDS = [(s) => s.title, (s) => s.category]
const SORT_KEYS = ['newest', 'oldest', 'title', 'updated']

export default function ContributorDashboard() {
  usePageTitle('My submissions')
  const { user } = useAuth()
  const [status, setStatus] = useState('')
  const { all, list, loading, error, hasData, reload } = useSubmissions(getMySubmissions, status)
  const listQuery = useListQuery(list, SEARCH_FIELDS)
  const { results, query, clearSearch } = listQuery
  // null, { mode: 'create' } or { mode: 'resubmit', submission }
  const [dialog, setDialog] = useState(null)

  const closeDialog = useCallback(() => setDialog(null), [])
  const openDialog = setDialog

  const handleCreate = async (data) => {
    const isFirst = hasData && !error && all.length === 0
    await createSubmission(data)
    setDialog(null)
    toast.success('Submission created', { description: 'It is now waiting for review.' })
    if (isFirst) celebrate()
    reload()
  }

  const handleResubmit = async (data) => {
    try {
      await resubmitSubmission(dialog.submission.id, data)
    } catch (err) {
      if (!isFinalRejection(err)) throw err
      // The submission changed or hit the limit: show why and load its real state.
      setDialog(null)
      const message = getErrorMessage(err)
      if (err.response.status === 409) toast.warning(message)
      else toast.error(message)
      reload()
      return
    }
    setDialog(null)
    toast.success('Submission resubmitted', { description: 'It is now waiting for review.' })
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
            <RotateCcw size={16} aria-hidden="true" />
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
    if (loading && !hasData) return <SkeletonCards />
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
        return (
          <EmptyState
            variant="filter"
            title={`No ${STATUS_LABELS[status].toLowerCase()} submissions`}
            message="Try another filter, or show all your submissions."
          >
            <button type="button" className="button button-secondary" onClick={() => setStatus('')}>
              Show all
            </button>
          </EmptyState>
        )
      }
      return (
        <EmptyState
          title="No submissions yet"
          message="Create your first one — a reviewer will look at it and leave feedback."
        >
          <button type="button" className="button" onClick={() => openDialog({ mode: 'create' })}>
            <Plus size={16} aria-hidden="true" />
            New submission
          </button>
        </EmptyState>
      )
    }
    if (results.length === 0) {
      return (
        <EmptyState
          variant="search"
          title={`No results for “${query}”`}
          message="Check the spelling, or search for another title or category."
        >
          <button type="button" className="button button-secondary" onClick={clearSearch}>
            Clear search
          </button>
        </EmptyState>
      )
    }
    return (
      <div className="submission-list" aria-busy={loading}>
        {results.map((submission) => (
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
    <section className="dashboard">
      <PageHeader
        title={<Greeting name={user.name} />}
        subtitle={
          <>
            <strong className="page-name">My submissions.</strong> Track your entries and resubmit
            rejected ones.
          </>
        }
        actions={
          <button type="button" className="button" onClick={() => openDialog({ mode: 'create' })}>
            <Plus size={16} aria-hidden="true" />
            New submission
          </button>
        }
      />
      <div className="overview">
        <StatsBar submissions={all} />
      </div>
      <div className="list-head">
        <div className="list-controls">
          <FilterTabs value={status} onChange={setStatus} />
          <ListToolbar
            listQuery={listQuery}
            placeholder="Search by title or category"
            sortKeys={SORT_KEYS}
          />
        </div>
        <ResultCount shown={results.length} total={list.length} visible={hasData && list.length > 0} />
      </div>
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
