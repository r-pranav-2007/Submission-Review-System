import { useState } from 'react'
import { getMySubmissions } from '../api/submissionApi.js'
import Alert from '../components/Alert.jsx'
import EmptyState from '../components/EmptyState.jsx'
import FilterTabs from '../components/FilterTabs.jsx'
import Spinner from '../components/Spinner.jsx'
import StatsBar from '../components/StatsBar.jsx'
import SubmissionCard from '../components/SubmissionCard.jsx'
import { useAuth } from '../context/useAuth.js'
import { useSubmissions } from '../hooks/useSubmissions.js'
import { STATUS_LABELS } from '../utils/submissions.js'

export default function ContributorDashboard() {
  const { user } = useAuth()
  const [status, setStatus] = useState('')
  const { all, list, loading, error, hasData, reload } = useSubmissions(getMySubmissions, status)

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
      return (
        <EmptyState
          message={
            status
              ? `No ${STATUS_LABELS[status].toLowerCase()} submissions.`
              : 'No submissions yet — create your first one'
          }
        />
      )
    }
    return (
      <div className="submission-list" aria-busy={loading}>
        {list.map((submission) => (
          <SubmissionCard key={submission.id} submission={submission} />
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
      </div>
      <StatsBar submissions={all} />
      <FilterTabs value={status} onChange={setStatus} />
      {renderList()}
    </section>
  )
}
