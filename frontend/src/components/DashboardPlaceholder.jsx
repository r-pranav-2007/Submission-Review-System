import { useAuth } from '../context/useAuth.js'
import RoleBadge from './RoleBadge.jsx'

export default function DashboardPlaceholder() {
  const { user } = useAuth()

  return (
    <div className="card">
      <h1>Welcome, {user.name}</h1>
      <RoleBadge role={user.role} />
    </div>
  )
}
