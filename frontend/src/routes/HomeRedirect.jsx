import { Navigate } from 'react-router-dom'
import Spinner from '../components/Spinner.jsx'
import { useAuth } from '../context/useAuth.js'
import Landing from '../pages/Landing.jsx'
import { dashboardPath } from './paths.js'

// "/" is the landing page for visitors; signed-in users go to their dashboard.
export default function HomeRedirect() {
  const { user, loading } = useAuth()

  if (loading) return <Spinner />
  if (user) return <Navigate to={dashboardPath(user.role)} replace />
  return <Landing />
}
