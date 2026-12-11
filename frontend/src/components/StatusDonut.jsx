const SEGMENTS = [
  { status: 'PENDING', label: 'Pending', color: 'var(--chart-pending)' },
  { status: 'APPROVED', label: 'Approved', color: 'var(--chart-approved)' },
  { status: 'REJECTED', label: 'Rejected', color: 'var(--chart-rejected)' },
]

const RADIUS = 46
const CIRCUMFERENCE = 2 * Math.PI * RADIUS
const GAP = 3

// A small donut chart of the status breakdown, with a legend. The chart has
// one text alternative; the legend repeats the numbers as text.
export default function StatusDonut({ submissions }) {
  const total = submissions.length
  const parts = SEGMENTS.map((segment) => ({
    ...segment,
    count: submissions.filter((s) => s.status === segment.status).length,
  }))
  const visible = parts.filter((p) => p.count > 0)
  const gap = visible.length > 1 ? GAP : 0
  const summary = parts.map((p) => `${p.count} ${p.label.toLowerCase()}`).join(', ')
  const percent = (count) => (total ? Math.round((count / total) * 100) : 0)

  // Each arc starts where the previous ones end.
  const arcs = visible.reduce((list, part) => {
    const offset = list.reduce((sum, arc) => sum + arc.length, 0)
    const length = (part.count / total) * CIRCUMFERENCE
    return [...list, { ...part, length, offset, dash: Math.max(length - gap, 0.01) }]
  }, [])

  return (
    <figure className="donut-card">
      <svg
        className="donut"
        viewBox="0 0 120 120"
        role="img"
        aria-label={total ? `Status breakdown of ${total} submissions: ${summary}` : 'No submissions yet'}
      >
        <defs>
          <linearGradient id="donut-brand" x1="0" y1="0" x2="1" y2="0.4">
            <stop offset="0" stopColor="var(--brand-1)" />
            <stop offset="0.5" stopColor="var(--brand-2)" />
            <stop offset="1" stopColor="var(--brand-3)" />
          </linearGradient>
        </defs>
        <circle cx="60" cy="60" r={RADIUS} fill="none" stroke="var(--surface-2)" strokeWidth="14" />
        <g transform="rotate(-90 60 60)">
          {arcs.map((arc) => (
            <circle
              key={arc.status}
              className="donut-arc"
              cx="60"
              cy="60"
              r={RADIUS}
              fill="none"
              stroke={arc.color}
              strokeWidth="14"
              strokeDasharray={`${arc.dash} ${CIRCUMFERENCE}`}
              strokeDashoffset={-arc.offset}
            />
          ))}
        </g>
        <text x="60" y="58" textAnchor="middle" className="donut-total" fill="url(#donut-brand)">
          {total}
        </text>
        <text x="60" y="75" textAnchor="middle" className="donut-caption">
          total
        </text>
      </svg>
      <figcaption>
        <span className="donut-title">Status breakdown</span>
        <ul className="donut-legend">
          {parts.map((part) => (
            <li key={part.status}>
              <span className="legend-name">
                <span className="legend-dot" style={{ background: part.color }} aria-hidden="true" />
                {part.label}
              </span>
              <span className="legend-count">{part.count}</span>
              <span className="legend-percent">{percent(part.count)}%</span>
            </li>
          ))}
        </ul>
      </figcaption>
    </figure>
  )
}
