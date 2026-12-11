// Original artwork: one document moving Submit -> Review -> Approved, with a
// loop back for a rejected entry. Each state has its own colour; neutrals are
// design tokens, so the cards follow the theme.

const STATES = [
  { id: 'submit', label: 'Submit', x: 8, y: 70, from: '#0e7490', to: '#0891b2' },
  { id: 'review', label: 'Review', x: 212, y: 176, from: '#b45309', to: '#c2660a' },
  { id: 'approved', label: 'Approved', x: 416, y: 70, from: '#047857', to: '#05885f' },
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
      <rect x="18" y="68" width="92" height="8" rx="4" fill="var(--text-muted)" opacity="0.5" />
      <rect x="18" y="88" width="138" height="7" rx="3.5" fill="var(--border)" />
      <rect x="18" y="104" width="112" height="7" rx="3.5" fill="var(--border)" />
      <rect x="18" y="126" width="62" height="20" rx="10" fill="#06b6d4" fillOpacity="0.22" />
    </>
  ),
  review: (
    <>
      <circle cx="31" cy="80" r="12" fill="url(#hero-brand)" />
      <path d="M56 66h88a10 10 0 0 1 10 10v22a10 10 0 0 1-10 10H70l-10 9v-9h-4a10 10 0 0 1-10-10V76a10 10 0 0 1 10-10Z" fill="#f59e0b" fillOpacity="0.2" />
      <rect x="60" y="78" width="78" height="6" rx="3" fill="#f59e0b" fillOpacity="0.85" />
      <rect x="60" y="91" width="54" height="6" rx="3" fill="#f59e0b" fillOpacity="0.5" />
      <rect x="18" y="128" width="136" height="7" rx="3.5" fill="var(--border)" />
    </>
  ),
  approved: (
    <>
      <circle cx="87" cy="102" r="34" fill="#10b981" fillOpacity="0.18" />
      <circle cx="87" cy="102" r="23" fill="#10b981" />
      <path d="m77 102 7 7 14-15" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M34 82v8m-4-4h8M140 116v8m-4-4h8" stroke="#f59e0b" strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="136" cy="78" r="4" fill="#ec4899" />
      <circle cx="38" cy="126" r="4" fill="#06b6d4" />
    </>
  ),
}

function StateCard({ state, className }) {
  return (
    <g className={className}>
      {/* The float animation sets a CSS transform, so the position is on an inner group. */}
      <g transform={`translate(${state.x} ${state.y})`}>
        <rect y="8" width="174" height="160" rx="18" fill={state.from} opacity="0.16" />
        <rect width="174" height="160" rx="18" fill="var(--surface)" stroke="var(--border)" />
        <path d="M0 48V18A18 18 0 0 1 18 0h138a18 18 0 0 1 18 18v30Z" fill={`url(#hero-${state.id})`} />
        <circle cx="29" cy="24" r="13" fill="#fff" fillOpacity="0.22" />
        <g transform="translate(29 24)" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
          {ICONS[state.id]}
        </g>
        <text x="52" y="29.5" fontSize="15" fontWeight="700" fill="#fff">
          {state.label}
        </text>
        {BODIES[state.id]}
      </g>
    </g>
  )
}

export default function HeroIllustration() {
  return (
    <svg className="hero-art" viewBox="0 0 600 470" role="img" aria-labelledby="hero-art-title">
      <title id="hero-art-title">
        A document moves from Submit to Review to Approved; a rejected one loops back to be
        resubmitted
      </title>
      <defs>
        {STATES.map((s) => (
          <linearGradient key={s.id} id={`hero-${s.id}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor={s.from} />
            <stop offset="1" stopColor={s.to} />
          </linearGradient>
        ))}
        <linearGradient id="hero-brand" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="var(--brand-1)" />
          <stop offset="0.5" stopColor="var(--brand-2)" />
          <stop offset="1" stopColor="var(--brand-3)" />
        </linearGradient>
        <marker id="hero-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
          <path d="M1 1 9 5 1 9" fill="none" stroke="var(--brand-2)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </marker>
        <marker id="hero-arrow-back" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
          <path d="M1 1 9 5 1 9" fill="none" stroke="var(--brand-3)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </marker>
      </defs>

      <circle cx="300" cy="235" r="215" fill="url(#hero-brand)" opacity="0.12" />
      <circle cx="300" cy="235" r="165" fill="none" stroke="url(#hero-brand)" strokeOpacity="0.4" strokeDasharray="2 9" strokeLinecap="round" strokeWidth="2" />

      {/* Submit -> Review -> Approved */}
      <g fill="none" stroke="var(--brand-2)" strokeWidth="3" strokeDasharray="6 5" strokeLinecap="round">
        <path className="hero-flow" d="M188 130C250 118 292 130 298 168" markerEnd="url(#hero-arrow)" />
        <path className="hero-flow" d="M390 262C450 268 496 262 502 240" markerEnd="url(#hero-arrow)" />
      </g>
      {/* Rejected: back to the contributor */}
      <path className="hero-flow" d="M206 290C130 318 96 290 94 240" fill="none" stroke="var(--brand-3)" strokeWidth="3" strokeDasharray="6 5" strokeLinecap="round" markerEnd="url(#hero-arrow-back)" />

      {STATES.map((s, i) => (
        <StateCard key={s.id} state={s} className={`hero-float hero-float-${i + 1}`} />
      ))}
    </svg>
  )
}
