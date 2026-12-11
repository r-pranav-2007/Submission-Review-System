// Original artwork: one document moving Submit -> Review -> Approved, with a
// loop back for a rejected entry. The cards are neutral; only each state's icon
// is coloured. All colours are design tokens, so it follows the theme.

const STATES = [
  { id: 'submit', label: 'Submit', x: 8, y: 70, color: 'var(--primary)' },
  { id: 'review', label: 'Review', x: 212, y: 176, color: 'var(--warning)' },
  { id: 'approved', label: 'Approved', x: 416, y: 70, color: 'var(--success)' },
]

const ICONS = {
  submit: <path d="M0 6V-6m-5 5 5-5 5 5" />,
  review: (
    <>
      <circle cx="-1.5" cy="-1.5" r="5" />
      <path d="m2.5 2.5 4 4" />
    </>
  ),
  approved: <path d="m-5.5 0 4 4 7-8" />,
}

const BODIES = {
  submit: (
    <>
      <rect x="18" y="68" width="92" height="8" rx="4" fill="var(--border-strong)" opacity="0.6" />
      <rect x="18" y="88" width="138" height="7" rx="3.5" fill="var(--border)" />
      <rect x="18" y="104" width="112" height="7" rx="3.5" fill="var(--border)" />
      <rect x="18" y="126" width="62" height="20" rx="10" fill="var(--surface-2)" stroke="var(--border)" />
    </>
  ),
  review: (
    <>
      <circle cx="31" cy="80" r="12" fill="var(--border)" />
      <path d="M56 66h88a10 10 0 0 1 10 10v22a10 10 0 0 1-10 10H70l-10 9v-9h-4a10 10 0 0 1-10-10V76a10 10 0 0 1 10-10Z" fill="var(--surface-2)" stroke="var(--border)" />
      <rect x="60" y="78" width="78" height="6" rx="3" fill="var(--border-strong)" opacity="0.6" />
      <rect x="60" y="91" width="54" height="6" rx="3" fill="var(--border-strong)" opacity="0.35" />
      <rect x="18" y="128" width="136" height="7" rx="3.5" fill="var(--border)" />
    </>
  ),
  approved: (
    <>
      <circle cx="87" cy="104" r="30" fill="var(--success)" fillOpacity="0.12" />
      <path d="m75 104 8 8 16-17" fill="none" stroke="var(--success)" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
}

function StateCard({ state, className }) {
  return (
    <g className={className}>
      {/* The float animation sets a CSS transform, so the position is on an inner group. */}
      <g transform={`translate(${state.x} ${state.y})`}>
        <rect y="6" width="174" height="160" rx="18" fill="var(--text)" opacity="0.06" />
        <rect width="174" height="160" rx="18" fill="var(--surface)" stroke="var(--border)" />
        <path d="M0 48h174" stroke="var(--border)" />
        <circle cx="29" cy="24" r="13" fill={state.color} fillOpacity="0.14" />
        <g transform="translate(29 24)" fill="none" stroke={state.color} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
          {ICONS[state.id]}
        </g>
        <text x="52" y="29.5" fontSize="15" fontWeight="700" fill="var(--text)">
          {state.label}
        </text>
        {BODIES[state.id]}
      </g>
    </g>
  )
}

const FLOWS = [
  'M188 130C250 118 292 130 298 168', // Submit -> Review
  'M390 262C450 268 496 262 502 240', // Review -> Approved
  'M206 290C130 318 96 290 94 240', // Rejected: back to the contributor
]

export default function HeroIllustration() {
  return (
    <svg className="hero-art" viewBox="0 0 600 470" role="img" aria-labelledby="hero-art-title">
      <title id="hero-art-title">
        A document moves from Submit to Review to Approved; a rejected one loops back to be
        resubmitted
      </title>
      <defs>
        <marker id="hero-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
          <path d="M1 1 9 5 1 9" fill="none" stroke="var(--primary)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </marker>
      </defs>

      <circle cx="300" cy="235" r="215" fill="var(--primary)" opacity="0.06" />

      <g fill="none" stroke="var(--primary)" strokeWidth="2.5" strokeDasharray="6 5" strokeLinecap="round" opacity="0.6">
        {FLOWS.map((d) => (
          <path key={d} className="hero-flow" d={d} markerEnd="url(#hero-arrow)" />
        ))}
      </g>

      {STATES.map((s, i) => (
        <StateCard key={s.id} state={s} className={`hero-float hero-float-${i + 1}`} />
      ))}
    </svg>
  )
}
