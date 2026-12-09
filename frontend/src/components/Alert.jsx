import { X } from 'lucide-react'

// An inline message; errors are announced immediately, successes politely.
export default function Alert({ type = 'error', children, onDismiss }) {
  return (
    <div className={`alert alert-${type}`} role={type === 'error' ? 'alert' : 'status'}>
      <span>{children}</span>
      {onDismiss && (
        <button type="button" className="alert-dismiss" aria-label="Dismiss message" onClick={onDismiss}>
          <X size={16} aria-hidden="true" />
        </button>
      )}
    </div>
  )
}
