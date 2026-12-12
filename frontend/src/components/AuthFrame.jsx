import { ArrowLeft, History, MessageSquareText, ShieldCheck } from 'lucide-react'
import { Link } from 'react-router-dom'
import { MAX_RESUBMISSIONS } from '../utils/submissions.js'
import AuthPreview from './AuthPreview.jsx'
import LogoMark from './LogoMark.jsx'
import ThemeToggle from './ThemeToggle.jsx'

const YEAR = new Date().getFullYear()

const POINTS = [
  { icon: History, text: 'Every version kept' },
  { icon: MessageSquareText, text: 'Rejections need a comment' },
  { icon: ShieldCheck, text: `${MAX_RESUBMISSIONS} resubmissions max, enforced on the server` },
]

// The sign-in and register pages: a full-height split screen with the form card
// on the left and a tinted brand panel on the right. Below 900px only the form
// is shown.
export default function AuthFrame({ children }) {
  return (
    <div className="auth-frame">
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      {/* Spans both halves: the logo over the form, the links over the panel. */}
      <header className="auth-header">
        <Link to="/" className="brand">
          <LogoMark size={36} />
          <span>Submission Review</span>
        </Link>
        <div className="auth-header-actions">
          <Link to="/" className="auth-back">
            <ArrowLeft size={16} aria-hidden="true" />
            <span>
              Back<span className="auth-back-more"> to home</span>
            </span>
          </Link>
          <ThemeToggle />
        </div>
      </header>
      <div className="auth-side">
        <main id="main" className="auth-main" tabIndex={-1}>
          {children}
        </main>
        <footer className="auth-footer">© {YEAR} Submission Review. All rights reserved.</footer>
      </div>
      <aside className="auth-panel" aria-label="About Submission Review">
        {/* Stays in view while a long form scrolls beside it. */}
        <div className="auth-panel-inner">
          <span className="auth-dots" aria-hidden="true" />
          <span className="auth-shape auth-shape-left" aria-hidden="true" />
          <span className="auth-shape auth-shape-right" aria-hidden="true" />
          <div className="auth-panel-group">
            <div>
              <h2>Clear decisions, every time.</h2>
              <p className="auth-panel-text">
                Submit your work, get a clear answer, and keep the full history.
              </p>
            </div>
            <AuthPreview />
            <ul className="auth-points">
              {POINTS.map((point) => (
                <li key={point.text}>
                  <point.icon size={22} aria-hidden="true" />
                  {point.text}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </aside>
    </div>
  )
}
