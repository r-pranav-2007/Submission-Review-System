import { MAX_RESUBMISSIONS } from '../utils/submissions.js'

export default function ResubmissionCounter({ used, max = MAX_RESUBMISSIONS }) {
  return (
    <p className="counter">
      Resubmissions used: {used} / {max}
      {used >= max && <span className="counter-limit">Limit reached</span>}
    </p>
  )
}
