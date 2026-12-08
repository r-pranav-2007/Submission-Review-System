import { Navigate, Outlet } from 'react-router-dom'
import Spinner from '../components/Spinner.jsx'
import { useAuth } from '../context/useAuth.js'
import { dashboardPath } from './paths.js'

export default function PublicOnlyRoute() {
  const { user, loading } = useAuth()

  if (loading) return <Spinner />
  if (user) return <Navigate to={dashboardPath(user.role)} replace />

  return <Outlet />
}
