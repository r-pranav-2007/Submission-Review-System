import { Link } from 'react-router-dom'
import EmptyState from '../components/EmptyState.jsx'
import { usePageTitle } from '../hooks/usePageTitle.js'

export default function Unauthorized() {
  usePageTitle('Access denied')
  return (
    <div className="status-page">
      <EmptyState
        headingTag="h1"
        variant="filter"
        title="Access denied"
        message="Your account does not have permission to view this page."
      >
        <Link to="/" className="button">
          Back to home
        </Link>
      </EmptyState>
    </div>
  )
}
