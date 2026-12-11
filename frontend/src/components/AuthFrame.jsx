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

// The sign-in and register pages: a full-height split screen with the form on
// the left and a brand panel on the right. Below 900px only the form is shown.
export default function AuthFrame({ children }) {
  return (
    <div className="auth-frame">
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <div className="auth-side">
        <header className="auth-header">
          <Link to="/" className="brand">
            <LogoMark size={28} />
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
        <main id="main" className="auth-main" tabIndex={-1}>
          {children}
        </main>
        <footer className="auth-footer">© {YEAR} Pranav. All rights reserved.</footer>
      </div>
      <aside className="auth-panel" aria-label="About Submission Review">
        {/* Stays in view while a long form scrolls beside it. */}
        <div className="auth-panel-inner">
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
                <point.icon size={18} aria-hidden="true" />
                {point.text}
              </li>
            ))}
          </ul>
        </div>
      </aside>
    </div>
  )
}
