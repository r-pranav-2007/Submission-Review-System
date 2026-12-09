import { CircleCheck, CircleX, Clock, Layers } from 'lucide-react'
import { useCountUp } from '../hooks/useCountUp.js'

function Stat({ id, label, value, icon: Icon }) {
  const shown = useCountUp(value)
  return (
    <div className={`stat stat-${id}`}>
      <span className="stat-icon">
        <Icon size={18} aria-hidden="true" />
      </span>
      <dt>{label}</dt>
      <dd>
        {/* Screen readers get the final number, not every step of the count. */}
        <span aria-hidden="true">{shown}</span>
        <span className="sr-only">{value}</span>
      </dd>
    </div>
  )
}

export default function StatsBar({ submissions }) {
  const count = (status) => submissions.filter((s) => s.status === status).length
  const stats = [
    { id: 'total', label: 'Total', value: submissions.length, icon: Layers },
    { id: 'pending', label: 'Pending', value: count('PENDING'), icon: Clock },
    { id: 'approved', label: 'Approved', value: count('APPROVED'), icon: CircleCheck },
    { id: 'rejected', label: 'Rejected', value: count('REJECTED'), icon: CircleX },
  ]

  return (
    <dl className="stats">
      {stats.map((stat) => (
        <Stat key={stat.id} {...stat} />
      ))}
    </dl>
  )
}
