import { Link } from 'react-router-dom'
import EmptyState from '../components/EmptyState.jsx'
import { usePageTitle } from '../hooks/usePageTitle.js'

export default function NotFound() {
  usePageTitle('Page not found')
  return (
    <div className="status-page">
      <EmptyState
        headingTag="h1"
        variant="search"
        title="Page not found"
        message="There is nothing at this address. It may have moved, or the link may be wrong."
      >
        <Link to="/" className="button">
          Back to home
        </Link>
      </EmptyState>
    </div>
  )
}
