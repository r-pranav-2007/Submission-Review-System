import { Check, X } from 'lucide-react'
import { useRef, useState } from 'react'
import { getErrorMessage } from '../api/submissionApi.js'
import Alert from './Alert.jsx'
import Field from './Field.jsx'

const COMMENT_MAX = 1000
const REJECT_COMMENT_MIN = 3

// Mirrors the backend's reviewRules: a comment is optional when approving and
// at least 3 characters when rejecting.
const validateComment = (decision, comment) => {
  if (decision === 'REJECTED' && comment.length < REJECT_COMMENT_MIN) {
    return `A comment of at least ${REJECT_COMMENT_MIN} characters is required when rejecting`
  }
  if (comment.length > COMMENT_MAX) return `Comment must be at most ${COMMENT_MAX} characters`
  return ''
}

// `onSubmit` receives the trimmed comment; when it throws, the error is shown here.
export default function ReviewForm({ decision, onSubmit, onCancel }) {
  const [comment, setComment] = useState('')
  const [fieldError, setFieldError] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const sendingRef = useRef(false)
  const isReject = decision === 'REJECTED'

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (sendingRef.current) return
    setError('')

    const trimmed = comment.trim()
    const message = validateComment(decision, trimmed)
    setFieldError(message)
    if (message) return

    sendingRef.current = true
    setSubmitting(true)
    try {
      await onSubmit(trimmed)
    } catch (err) {
      setError(getErrorMessage(err))
      const details = err.response?.data?.errors ?? []
      setFieldError(details.find((d) => d.field === 'comment')?.message ?? '')
      sendingRef.current = false
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      {error && <Alert>{error}</Alert>}
      <Field
        id="review-comment"
        label={isReject ? 'Comment (required)' : 'Comment (optional)'}
        error={fieldError}
      >
        <textarea
          id="review-comment"
          name="comment"
          rows={4}
          maxLength={COMMENT_MAX}
          value={comment}
          aria-invalid={Boolean(fieldError)}
          aria-describedby="review-comment-hint"
          onChange={(event) => {
            setComment(event.target.value)
            setFieldError('')
          }}
        />
        <p id="review-comment-hint" className="char-count">
          {isReject
            ? 'Tell the contributor what to change (at least 3 characters).'
            : 'Optional feedback for the contributor.'}
        </p>
      </Field>
      <div className="form-actions">
        <button type="button" className="button button-secondary" onClick={onCancel} disabled={submitting}>
          Cancel
        </button>
        <button
          type="submit"
          className={`button ${isReject ? 'button-reject' : 'button-approve'}`}
          disabled={submitting}
        >
          {isReject ? <X size={16} aria-hidden="true" /> : <Check size={16} aria-hidden="true" />}
          {submitting ? 'Saving...' : isReject ? 'Confirm rejection' : 'Confirm approval'}
        </button>
      </div>
    </form>
  )
}
