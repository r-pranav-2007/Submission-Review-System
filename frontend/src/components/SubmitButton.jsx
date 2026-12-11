import { ArrowRight } from 'lucide-react'

// A form's full-width primary button; while `busy` it shows a spinner.
export default function SubmitButton({ busy, children }) {
  return (
    <button
      type="submit"
      className={`button button-block button-cta button-submit${busy ? ' is-busy' : ''}`}
      disabled={busy}
    >
      {busy && <span className="spinner" aria-hidden="true" />}
      {children}
      {!busy && <ArrowRight size={18} aria-hidden="true" />}
    </button>
  )
}
