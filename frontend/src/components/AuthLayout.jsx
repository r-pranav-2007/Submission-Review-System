import AuthIcon from './illustrations/AuthIcon.jsx'

// The form card of the sign-in and register pages (see AuthFrame). `icon` is
// signin or register.
export default function AuthLayout({ icon, title, subtitle, children }) {
  return (
    <div className="auth-card">
      <div className="auth-heading">
        <AuthIcon variant={icon} />
        <h1>{title}</h1>
        {subtitle && <p>{subtitle}</p>}
      </div>
      {children}
    </div>
  )
}
