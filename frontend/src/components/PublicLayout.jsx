import { useEffect } from 'react'
import { Link, NavLink, useLocation, useNavigationType } from 'react-router-dom'
import { SECTIONS, sectionPath } from '../utils/sections.js'
import LogoMark from './LogoMark.jsx'
import PublicFooter from './PublicFooter.jsx'
import ThemeToggle from './ThemeToggle.jsx'

const NAV_SECTIONS = [
  SECTIONS.how,
  SECTIONS.roles,
  { ...SECTIONS.rule, label: 'The rule' },
]

// The frame for visitors who are not signed in: the landing, sign-in and
// register pages.
export default function PublicLayout({ children }) {
  const { pathname, hash } = useLocation()
  const navigationType = useNavigationType()

  // A footer link would otherwise open the next page scrolled to its bottom.
  // Back and forward (POP) keep the browser's own scroll position.
  useEffect(() => {
    if (!hash && navigationType !== 'POP') window.scrollTo(0, 0)
  }, [pathname, hash, navigationType])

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
          {pathname === '/' && (
            <nav className="section-nav" aria-label="On this page">
              {NAV_SECTIONS.map((section) => (
                <Link key={section.id} to={sectionPath(section)}>
                  {section.label}
                </Link>
              ))}
            </nav>
          )}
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
      <PublicFooter />
    </div>
  )
}
