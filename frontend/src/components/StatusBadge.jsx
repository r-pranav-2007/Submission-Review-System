import { CircleCheck, CircleX, Clock } from 'lucide-react'
import { STATUS_LABELS } from '../utils/submissions.js'

const ICONS = { PENDING: Clock, APPROVED: CircleCheck, REJECTED: CircleX }

export default function StatusBadge({ status }) {
  const Icon = ICONS[status]
  return (
    <span className={`badge badge-${status.toLowerCase()}`}>
      {Icon && <Icon size={13} strokeWidth={2.5} aria-hidden="true" />}
      {STATUS_LABELS[status] ?? status}
    </span>
  )
}
