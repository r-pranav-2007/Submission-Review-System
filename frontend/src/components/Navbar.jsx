import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/useAuth.js'
import RoleBadge from './RoleBadge.jsx'
import ThemeToggle from './ThemeToggle.jsx'

export default function Navbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <header className="navbar">
      <Link to="/" className="brand">
        Submission Review
      </Link>
      <div className="navbar-user">
        <ThemeToggle />
        {user && (
          <nav className="navbar-user" aria-label="Account">
          <span className="navbar-name">{user.name}</span>
          <RoleBadge role={user.role} />
          <button type="button" className="button button-secondary" onClick={handleLogout}>
            Logout
          </button>
          </nav>
        )}
      </div>
    </header>
  )
}
