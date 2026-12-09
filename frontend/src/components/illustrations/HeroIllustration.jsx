// Original artwork: three documents moving through review. One waits for
// review, one is approved, one was rejected and comes back as version 2.
// Colours are design tokens, so it follows the theme.

function Lines({ x, y, widths }) {
  return widths.map((w, i) => (
    <rect key={i} x={x} y={y + i * 14} width={w} height="6" rx="3" fill="var(--border)" />
  ))
}

function Doc({ x, y, tone, title, version, children }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect width="168" height="122" rx="14" fill="var(--surface)" stroke="var(--border)" />
      <rect x="16" y="18" width="30" height="30" rx="8" fill="var(--primary-soft)" />
      <path d="M25 27h8l4 4v10H25z" fill="none" stroke="var(--primary)" strokeWidth="2" strokeLinejoin="round" />
      <rect x="56" y="20" width={title} height="8" rx="4" fill="var(--text-muted)" opacity="0.55" />
      <text x="56" y="45" fontSize="11" fontWeight="600" fill="var(--text-muted)">
        {version}
      </text>
      <Lines x={16} y={62} widths={[136, 112]} />
      <g transform="translate(16 90)">
        <rect width="92" height="22" rx="11" fill={`var(--${tone}-soft)`} />
        {children}
      </g>
    </g>
  )
}

export default function HeroIllustration() {
  return (
    <svg className="hero-art" viewBox="0 0 480 400" role="img" aria-labelledby="hero-art-title">
      <title id="hero-art-title">
        Three documents moving through review: one pending, one approved, one rejected and
        resubmitted
      </title>
      <defs>
        <linearGradient id="hero-glow" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="var(--primary)" stopOpacity="0.22" />
          <stop offset="1" stopColor="var(--primary)" stopOpacity="0.04" />
        </linearGradient>
        <marker id="hero-arrow" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="7" markerHeight="7" orient="auto">
          <path d="M1 1 9 5 1 9" fill="none" stroke="var(--primary)" strokeWidth="1.6" strokeLinecap="round" />
        </marker>
      </defs>

      <circle cx="250" cy="200" r="178" fill="url(#hero-glow)" />
      <circle cx="250" cy="200" r="128" fill="none" stroke="var(--primary)" strokeOpacity="0.15" strokeDasharray="3 7" />

      {/* Flow: submitted -> reviewed -> resubmitted */}
      <path className="hero-flow" d="M150 178 C 190 120, 230 110, 268 112" fill="none" stroke="var(--primary)" strokeWidth="2" strokeDasharray="5 6" markerEnd="url(#hero-arrow)" />
      <path className="hero-flow" d="M300 166 C 300 220, 300 240, 296 262" fill="none" stroke="var(--primary)" strokeWidth="2" strokeDasharray="5 6" markerEnd="url(#hero-arrow)" />

      <g className="hero-float hero-float-1">
        <Doc x={20} y={70} tone="warning" title={72} version="v1 · Pending">
          <circle cx="15" cy="11" r="6" fill="none" stroke="var(--warning)" strokeWidth="1.8" />
          <path d="M15 8v3.4l2.2 1.4" fill="none" stroke="var(--warning)" strokeWidth="1.6" strokeLinecap="round" />
          <rect x="28" y="8" width="52" height="6" rx="3" fill="var(--warning)" opacity="0.7" />
        </Doc>
      </g>

      <g className="hero-float hero-float-2">
        <Doc x={272} y={44} tone="success" title={64} version="v1 · Approved">
          <circle cx="15" cy="11" r="6.5" fill="var(--success)" />
          <path d="m12 11 2.2 2.2 4-4.2" fill="none" stroke="var(--surface)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="28" y="8" width="52" height="6" rx="3" fill="var(--success)" opacity="0.7" />
        </Doc>
      </g>

      <g className="hero-float hero-float-3">
        <Doc x={212} y={262} tone="danger" title={80} version="v2 · Resubmitted">
          <path d="M19.5 8.5a6 6 0 1 0 1.4 4.5" fill="none" stroke="var(--danger)" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M20.5 5v4h-4" fill="none" stroke="var(--danger)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="28" y="8" width="52" height="6" rx="3" fill="var(--danger)" opacity="0.7" />
        </Doc>
      </g>

      {/* Resubmission counter: 1 of 2 used */}
      {/* The animation sets a CSS transform, so the position sits on an inner group. */}
      <g className="hero-float hero-float-3">
        <g transform="translate(40 262)">
          <rect width="148" height="58" rx="12" fill="var(--surface)" stroke="var(--border)" />
          <text x="14" y="23" fontSize="11" fontWeight="600" fill="var(--text-muted)">
            Resubmissions 1 / 2
          </text>
          <rect x="14" y="34" width="56" height="8" rx="4" fill="var(--primary)" />
          <rect x="78" y="34" width="56" height="8" rx="4" fill="var(--border)" />
        </g>
      </g>
    </svg>
  )
}
