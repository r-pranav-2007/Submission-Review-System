import { Check } from 'lucide-react'
import AuthIllustration from './illustrations/AuthIllustration.jsx'

const POINTS = [
  'Every version of an entry is kept',
  'Rejections always come with a comment',
  'Up to 2 resubmissions, enforced on the server',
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
            <li key={point}>
              <Check size={16} aria-hidden="true" />
              {point}
            </li>
          ))}
        </ul>
      </aside>
    </div>
  )
}
