import { MAX_RESUBMISSIONS } from '../utils/submissions.js'

// "Resubmissions used: 1 / 2" with a bar of one segment per allowed
// resubmission; the fill runs green, amber, then rose at the limit. The text carries the meaning,
// so the bar is hidden from assistive technology.
export default function ResubmissionCounter({ used, max = MAX_RESUBMISSIONS, compact = false }) {
  const atLimit = used >= max

  return (
    <div className={`counter${atLimit ? ' counter-at-limit' : ''}${compact ? ' counter-compact' : ''}`}>
      <p className="counter-text">
        {compact ? (
          <span>
            {used}/{max} resubmissions
          </span>
        ) : (
          <span>
            Resubmissions used: {used} / {max}
          </span>
        )}
        {atLimit && !compact && <span className="counter-limit">Limit reached</span>}
      </p>
      <span className="counter-bar" aria-hidden="true">
        {Array.from({ length: max }, (_, i) => (
          <span key={i} className={`counter-segment${i < used ? ' is-used' : ''}`} />
        ))}
      </span>
    </div>
  )
}
