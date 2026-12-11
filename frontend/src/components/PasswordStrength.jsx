import { passwordStrength } from '../utils/passwordStrength.js'

// Three bars and a word. Purely a hint: it never blocks the form.
export default function PasswordStrength({ password }) {
  const { level, label } = password ? passwordStrength(password) : { level: 0, label: '' }

  return (
    <div className={`strength strength-${level}`}>
      <span className="strength-bars" aria-hidden="true">
        {[1, 2, 3].map((bar) => (
          <span key={bar} className={bar <= level ? 'is-on' : ''} />
        ))}
      </span>
      <span className="strength-text" aria-live="polite">
        {label && (
          <>
            Password strength: <strong>{label}</strong>
          </>
        )}
      </span>
    </div>
  )
}
