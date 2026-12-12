import { ClipboardCheck, LayoutDashboard, LogOut, Menu, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/useAuth.js'
import { useMediaQuery } from '../hooks/useMediaQuery.js'
import { dashboardPath } from '../routes/paths.js'
import LogoMark from './LogoMark.jsx'
import RoleBadge from './RoleBadge.jsx'
import ThemeToggle from './ThemeToggle.jsx'

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'

const NAV = {
  CONTRIBUTOR: { label: 'My submissions', icon: LayoutDashboard },
  REVIEWER: { label: 'Review queue', icon: ClipboardCheck },
}

const initials = (name = '') =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('') || '?'

// The frame for signed-in users: a sidebar on desktop, a top bar with a
// slide-in drawer below 768px.
export default function AppShell({ children }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const isMobile = useMediaQuery('(max-width: 767.98px)')
  const [drawerOpen, setDrawerOpen] = useState(false)
  const sidebarRef = useRef(null)
  const menuButtonRef = useRef(null)
  const open = isMobile && drawerOpen
  const nav = NAV[user.role] ?? NAV.CONTRIBUTOR
  const NavIcon = nav.icon

  const closeDrawer = () => setDrawerOpen(false)

  const handleLogout = () => {
    setDrawerOpen(false)
    logout()
    navigate('/login', { replace: true })
  }

  // While the drawer is open: focus moves into it, Tab stays inside, Esc
  // closes it, the page behind does not scroll, and focus returns on close.
  useEffect(() => {
    if (!open) return undefined
    const sidebar = sidebarRef.current
    const menuButton = menuButtonRef.current
    sidebar.querySelector(FOCUSABLE)?.focus()

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setDrawerOpen(false)
        return
      }
      if (event.key !== 'Tab') return
      const items = [...sidebar.querySelectorAll(FOCUSABLE)]
      if (items.length === 0) return
      const first = items[0]
      const last = items[items.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }

    const { overflow } = document.body.style
    document.body.style.overflow = 'hidden'
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = overflow
      menuButton?.focus()
    }
  }, [open])

  return (
    <div className="app-shell">
      <a href="#main" className="skip-link">
        Skip to content
      </a>

      <header className="app-topbar">
        <button
          ref={menuButtonRef}
          type="button"
          className="icon-button"
          aria-label="Open navigation"
          aria-expanded={open}
          aria-controls="app-sidebar"
          onClick={() => setDrawerOpen(true)}
        >
          <Menu size={20} aria-hidden="true" />
        </button>
        <Link to={dashboardPath(user.role)} className="brand">
          <LogoMark size={32} />
          <span>Submission Review</span>
        </Link>
        <ThemeToggle />
      </header>

      {open && <div className="drawer-backdrop" onClick={closeDrawer} aria-hidden="true" />}

      <aside
        id="app-sidebar"
        ref={sidebarRef}
        className={`sidebar${open ? ' sidebar-open' : ''}`}
        // Off screen on mobile while closed, so it must not be reachable.
        inert={isMobile && !drawerOpen}
        role={open ? 'dialog' : undefined}
        aria-modal={open || undefined}
        aria-label={open ? 'Navigation' : undefined}
      >
        <div className="sidebar-head">
          <Link to={dashboardPath(user.role)} className="brand" onClick={closeDrawer}>
            <LogoMark size={32} />
            <span>Submission Review</span>
          </Link>
          {isMobile && (
            <button
              type="button"
              className="icon-button"
              aria-label="Close navigation"
              onClick={closeDrawer}
            >
              <X size={20} aria-hidden="true" />
            </button>
          )}
        </div>

        <nav className="sidebar-nav" aria-label="Main">
          <NavLink to={dashboardPath(user.role)} className="sidebar-link" onClick={closeDrawer}>
            <NavIcon size={18} aria-hidden="true" />
            <span>{nav.label}</span>
          </NavLink>
        </nav>

        <div className="sidebar-foot">
          <div className="sidebar-row">
            <RoleBadge role={user.role} />
            <ThemeToggle />
          </div>
          <div className="user-card">
            <span className="avatar" aria-hidden="true">
              {initials(user.name)}
            </span>
            <div className="user-card-text">
              <span className="user-card-name">{user.name}</span>
              <span className="user-card-email">{user.email}</span>
            </div>
          </div>
          <button type="button" className="button button-secondary button-block" onClick={handleLogout}>
            <LogOut size={16} aria-hidden="true" />
            Logout
          </button>
        </div>
      </aside>

      <main id="main" className="app-main" tabIndex={-1}>
        <div className="app-content">{children}</div>
      </main>
    </div>
  )
}
