import { Send } from 'lucide-react'
import { useRef, useState } from 'react'
import { getErrorMessage } from '../api/submissionApi.js'
import { LIMITS, validateSubmission } from '../utils/submissionValidation.js'
import Alert from './Alert.jsx'
import Field from './Field.jsx'

const toForm = (submission) => ({
  title: submission?.title ?? '',
  description: submission?.description ?? '',
  category: submission?.category ?? '',
})

// mode "create" starts empty; mode "resubmit" is prefilled from `submission`.
// `onSubmit` receives the trimmed values; when it throws, the error is shown here.
export default function SubmissionForm({ mode = 'create', submission, onSubmit, onCancel }) {
  const [form, setForm] = useState(() => toForm(mode === 'resubmit' ? submission : null))
  const [fieldErrors, setFieldErrors] = useState({})
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  // State updates are async, so a fast double click could otherwise send twice.
  const sendingRef = useRef(false)

  const handleChange = ({ target }) => {
    setForm((f) => ({ ...f, [target.name]: target.value }))
    setFieldErrors((errors) => ({ ...errors, [target.name]: undefined }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (sendingRef.current) return
    setError('')

    const errors = validateSubmission(form)
    setFieldErrors(errors)
    if (Object.keys(errors).length > 0) return

    sendingRef.current = true
    setSubmitting(true)
    try {
      await onSubmit({
        title: form.title.trim(),
        description: form.description.trim(),
        category: form.category.trim(),
      })
      // On success the parent closes the modal, which unmounts this form.
    } catch (err) {
      setError(getErrorMessage(err))
      const details = err.response?.data?.errors ?? []
      setFieldErrors(Object.fromEntries(details.map((d) => [d.field, d.message])))
      sendingRef.current = false
      setSubmitting(false)
    }
  }

  const inputProps = (name) => ({
    id: name,
    name,
    value: form[name],
    onChange: handleChange,
    maxLength: LIMITS[name].max,
    'aria-invalid': Boolean(fieldErrors[name]),
  })

  const descriptionLength = form.description.trim().length
  const isResubmit = mode === 'resubmit'

  return (
    <form onSubmit={handleSubmit} noValidate>
      {error && <Alert>{error}</Alert>}
      <Field id="title" label="Title" error={fieldErrors.title}>
        <input {...inputProps('title')} autoComplete="off" />
      </Field>
      <Field id="description" label="Description" error={fieldErrors.description}>
        <textarea {...inputProps('description')} rows={6} aria-describedby="description-count" />
        <p
          id="description-count"
          className={`char-count${descriptionLength > 0 && descriptionLength < LIMITS.description.min ? ' char-count-short' : ''}`}
        >
          {descriptionLength} / {LIMITS.description.max} characters (minimum {LIMITS.description.min})
        </p>
      </Field>
      <Field id="category" label="Category (optional)" error={fieldErrors.category}>
        <input {...inputProps('category')} autoComplete="off" />
      </Field>
      <div className="form-actions">
        {onCancel && (
          <button type="button" className="button button-secondary" onClick={onCancel} disabled={submitting}>
            Cancel
          </button>
        )}
        <button type="submit" className="button" disabled={submitting}>
          <Send size={16} aria-hidden="true" />
          {submitting
            ? isResubmit
              ? 'Resubmitting...'
              : 'Submitting...'
            : isResubmit
              ? 'Resubmit'
              : 'Submit'}
        </button>
      </div>
    </form>
  )
}
