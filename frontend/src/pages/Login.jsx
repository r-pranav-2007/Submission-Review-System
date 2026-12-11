import { Mail } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { getErrorMessage } from '../api/axios.js'
import AuthLayout from '../components/AuthLayout.jsx'
import Field from '../components/Field.jsx'
import InputWithIcon from '../components/InputWithIcon.jsx'
import PasswordInput from '../components/PasswordInput.jsx'
import SubmitButton from '../components/SubmitButton.jsx'
import { useAuth } from '../context/useAuth.js'
import { dashboardPath } from '../routes/paths.js'
import { usePageTitle } from '../hooks/usePageTitle.js'
import { useSlowRequest } from '../hooks/useSlowRequest.js'

export default function Login() {
  usePageTitle('Sign in')
  const { login } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [slow, trackSlow] = useSlowRequest()

  const handleChange = ({ target }) => setForm((f) => ({ ...f, [target.name]: target.value }))

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      const user = await trackSlow(login({ email: form.email.trim(), password: form.password }))
      navigate(dashboardPath(user.role), { replace: true })
    } catch (err) {
      setError(getErrorMessage(err))
      setSubmitting(false)
    }
  }

  return (
    <AuthLayout
      icon="signin"
      title="Sign in"
      subtitle="Welcome back. Sign in to continue to your dashboard."
    >
      {error && (
        <p className="alert" role="alert">
          {error}
        </p>
      )}
      <form onSubmit={handleSubmit}>
        <Field id="email" label="Email">
          <InputWithIcon icon={Mail}>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="you@company.com"
              value={form.email}
              onChange={handleChange}
              required
            />
          </InputWithIcon>
        </Field>
        <Field id="password" label="Password">
          <PasswordInput
            id="password"
            name="password"
            autoComplete="current-password"
            placeholder="Enter your password"
            value={form.password}
            onChange={handleChange}
            required
          />
        </Field>
        <SubmitButton busy={submitting}>
          {submitting ? (slow ? 'Connecting to server…' : 'Signing in…') : 'Sign in'}
        </SubmitButton>
      </form>
      <p className="auth-switch">
        New here? <Link to="/register">Create an account</Link>
      </p>
    </AuthLayout>
  )
}
