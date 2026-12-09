import { Link } from 'react-router-dom'

export default function Unauthorized() {
  return (
    <div className="card narrow">
      <h1>Access denied</h1>
      <p>Your account does not have permission to view this page.</p>
      <Link to="/">Back to home</Link>
    </div>
  )
}
