import { History, MessageSquareText, ShieldCheck } from 'lucide-react'
import AuthIllustration from './illustrations/AuthIllustration.jsx'

const POINTS = [
  { icon: History, text: 'Every version of an entry is kept' },
  { icon: MessageSquareText, text: 'Rejections always come with a comment' },
  { icon: ShieldCheck, text: 'Up to 2 resubmissions, enforced on the server' },
]

// Sign-in and register: the form on one side, a branded panel on the other.
// Below 900px they stack, form first.
export default function AuthLayout({ title, subtitle, children }) {
  return (
    <div className="auth-split">
      <div className="auth-form-side">
        <div className="auth-card">
          <h1>{title}</h1>
          {subtitle && <p className="auth-subtitle">{subtitle}</p>}
          {children}
        </div>
      </div>
      <aside className="auth-panel" aria-label="About Submission Review">
        <AuthIllustration />
        <h2>Clear decisions, every time.</h2>
        <ul>
          {POINTS.map((point) => (
            <li key={point.text}>
              <span className="auth-point-icon">
                <point.icon size={18} aria-hidden="true" />
              </span>
              {point.text}
            </li>
          ))}
        </ul>
      </aside>
    </div>
  )
}
