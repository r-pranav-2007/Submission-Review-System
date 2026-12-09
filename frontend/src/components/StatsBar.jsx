export default function StatsBar({ submissions }) {
  const count = (status) => submissions.filter((s) => s.status === status).length
  const stats = [
    { key: 'total', label: 'Total', value: submissions.length },
    { key: 'pending', label: 'Pending', value: count('PENDING') },
    { key: 'approved', label: 'Approved', value: count('APPROVED') },
    { key: 'rejected', label: 'Rejected', value: count('REJECTED') },
  ]

  return (
    <dl className="stats">
      {stats.map((stat) => (
        <div key={stat.key} className={`stat stat-${stat.key}`}>
          <dt>{stat.label}</dt>
          <dd>{stat.value}</dd>
        </div>
      ))}
    </dl>
  )
}
