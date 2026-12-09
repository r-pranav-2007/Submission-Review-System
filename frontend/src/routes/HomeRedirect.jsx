import { Navigate } from 'react-router-dom'
import Spinner from '../components/Spinner.jsx'
import { useAuth } from '../context/useAuth.js'
import { dashboardPath } from './paths.js'

export default function HomeRedirect() {
  const { user, loading } = useAuth()

  if (loading) return <Spinner />
  return <Navigate to={user ? dashboardPath(user.role) : '/login'} replace />
}
