import { KeyRound, Mail, UserRound } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { getErrorMessage } from '../api/axios.js'
import AuthLayout from '../components/AuthLayout.jsx'
import Field from '../components/Field.jsx'
import InputWithIcon from '../components/InputWithIcon.jsx'
import PasswordInput from '../components/PasswordInput.jsx'
import PasswordStrength from '../components/PasswordStrength.jsx'
import RoleOptions from '../components/RoleOptions.jsx'
import SubmitButton from '../components/SubmitButton.jsx'
import { useAuth } from '../context/useAuth.js'
import { dashboardPath } from '../routes/paths.js'
import { validateRegistration } from './registerValidation.js'
import { usePageTitle } from '../hooks/usePageTitle.js'
import { useSlowRequest } from '../hooks/useSlowRequest.js'

const EMPTY_FORM = {
  name: '',
  email: '',
  password: '',
  confirmPassword: '',
  role: 'CONTRIBUTOR',
  inviteCode: '',
}

export default function Register() {
  usePageTitle('Create an account')
  const { register } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState(EMPTY_FORM)
  const [fieldErrors, setFieldErrors] = useState({})
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [slow, trackSlow] = useSlowRequest()
  const isReviewer = form.role === 'REVIEWER'

  const handleChange = ({ target }) => {
    setForm((f) => ({ ...f, [target.name]: target.value }))
    setFieldErrors((errors) => ({ ...errors, [target.name]: undefined }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')

    const errors = validateRegistration(form)
    setFieldErrors(errors)
    if (Object.keys(errors).length > 0) return

    const { name, email, password, role, inviteCode } = form
    setSubmitting(true)
    try {
      const user = await trackSlow(
        register({
          name: name.trim(),
          email: email.trim(),
          password,
          role,
          ...(isReviewer && { inviteCode }),
        }),
      )
      navigate(dashboardPath(user.role), { replace: true })
    } catch (err) {
      setError(getErrorMessage(err))
      // Show the backend's per-field validation messages next to their inputs.
      const details = err.response?.data?.errors ?? []
      setFieldErrors(Object.fromEntries(details.map((d) => [d.field, d.message])))
      setSubmitting(false)
    }
  }

  const inputProps = (name) => ({
    id: name,
    name,
    value: form[name],
    onChange: handleChange,
    'aria-invalid': fieldErrors[name] ? true : undefined,
    'aria-describedby': fieldErrors[name] ? `${name}-error` : undefined,
  })

  return (
    <AuthLayout
      icon="register"
      title="Create an account"
      subtitle="Contributors can sign up right away. Reviewers need an invite code."
    >
      {error && (
        <p className="alert" role="alert">
          {error}
        </p>
      )}
      <form onSubmit={handleSubmit} noValidate>
        <Field id="name" label="Name" error={fieldErrors.name}>
          <InputWithIcon icon={UserRound}>
            <input {...inputProps('name')} autoComplete="name" placeholder="John Doe" />
          </InputWithIcon>
        </Field>
        <Field id="email" label="Email" error={fieldErrors.email}>
          <InputWithIcon icon={Mail}>
            <input
              {...inputProps('email')}
              type="email"
              autoComplete="email"
              placeholder="you@company.com"
            />
          </InputWithIcon>
        </Field>
        <Field id="password" label="Password" error={fieldErrors.password}>
          <PasswordInput
            {...inputProps('password')}
            autoComplete="new-password"
            placeholder="Create a password"
          />
          <PasswordStrength password={form.password} />
        </Field>
        <Field id="confirmPassword" label="Confirm password" error={fieldErrors.confirmPassword}>
          <PasswordInput
            {...inputProps('confirmPassword')}
            autoComplete="new-password"
            placeholder="Confirm your password"
          />
        </Field>
        <RoleOptions value={form.role} onChange={handleChange} error={fieldErrors.role} />
        {isReviewer && (
          <div className="slide-in">
            <Field id="inviteCode" label="Reviewer invite code (required)" error={fieldErrors.inviteCode}>
              <InputWithIcon icon={KeyRound}>
                <input
                  {...inputProps('inviteCode')}
                  autoComplete="off"
                  placeholder="Enter invite code"
                />
              </InputWithIcon>
            </Field>
          </div>
        )}
        <SubmitButton busy={submitting}>
          {submitting ? (slow ? 'Connecting to server…' : 'Creating account…') : 'Create account'}
        </SubmitButton>
      </form>
      <p className="auth-switch">
        Already have an account? <Link to="/login">Sign in</Link>
      </p>
    </AuthLayout>
  )
}
