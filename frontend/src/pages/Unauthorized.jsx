import { Link } from 'react-router-dom'
import { usePageTitle } from '../hooks/usePageTitle.js'

export default function Unauthorized() {
  usePageTitle('Access denied')
  return (
    <div className="card narrow">
      <h1>Access denied</h1>
      <p>Your account does not have permission to view this page.</p>
      <Link to="/">Back to home</Link>
    </div>
  )
}
