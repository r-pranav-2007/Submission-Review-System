import { Link, NavLink } from 'react-router-dom'
import LogoMark from './LogoMark.jsx'
import ThemeToggle from './ThemeToggle.jsx'

// The frame for visitors who are not signed in: the landing, sign-in and
// register pages.
export default function PublicLayout({ children }) {
  return (
    <div className="public-layout">
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <header className="public-header">
        <div className="public-header-inner">
          <Link to="/" className="brand">
            <LogoMark size={28} />
            <span>Submission Review</span>
          </Link>
          <nav className="public-nav" aria-label="Account">
            <ThemeToggle />
            <NavLink to="/login" className="button button-ghost">
              Sign in
            </NavLink>
            <NavLink to="/register" className="button">
              Get started
            </NavLink>
          </nav>
        </div>
      </header>
      <main id="main" className="public-main" tabIndex={-1}>
        {children}
      </main>
    </div>
  )
}
