import { Navigate, Outlet } from 'react-router-dom'
import Spinner from '../components/Spinner.jsx'
import { useAuth } from '../context/useAuth.js'

// A convenience for the user only: the API enforces the same rules on every request.
export default function ProtectedRoute({ roles }) {
  const { user, loading, error } = useAuth()

  if (loading) return <Spinner />
  if (error) {
    return (
      <div className="card narrow">
        <p className="alert" role="alert">
          {error}
        </p>
        <button type="button" className="button" onClick={() => window.location.reload()}>
          Retry
        </button>
      </div>
    )
  }
  if (!user) return <Navigate to="/login" replace />
  if (roles && !roles.includes(user.role)) return <Navigate to="/unauthorized" replace />

  return <Outlet />
}
