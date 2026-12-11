// Original artwork for empty states: an open tray with a document, confetti
// dots, and a small badge whose icon and colour change with the situation.
const BADGES = {
  empty: {
    color: '#7c3aed',
    icon: <path d="M115 30v12m-6-6h12" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" />,
  },
  done: {
    color: '#047857',
    icon: (
      <path d="m109 36 4.5 4.5 8-8.5" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
    ),
  },
  filter: {
    color: '#0e7490',
    icon: <path d="M108 30.5h14l-5.5 6.5v5.5l-3-1.6V37z" fill="#fff" />,
  },
  search: {
    color: '#db2777',
    icon: (
      <g fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round">
        <circle cx="113.5" cy="34.5" r="4.8" />
        <path d="m117.2 38.2 3.8 3.8" />
      </g>
    ),
  },
}

export default function EmptyIllustration({ variant = 'empty' }) {
  const badge = BADGES[variant] ?? BADGES.empty
  return (
    <svg className="empty-art" viewBox="0 0 160 124" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="empty-brand" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="var(--brand-1)" />
          <stop offset="0.55" stopColor="var(--brand-2)" />
          <stop offset="1" stopColor="var(--brand-3)" />
        </linearGradient>
      </defs>
      <circle cx="80" cy="60" r="56" fill="url(#empty-brand)" opacity="0.13" />
      <ellipse cx="80" cy="113" rx="50" ry="5" fill="url(#empty-brand)" opacity="0.22" />

      <g transform="rotate(-7 70 50)">
        <rect x="46" y="24" width="54" height="62" rx="8" fill="#06b6d4" fillOpacity="0.35" />
      </g>
      <rect x="54" y="20" width="54" height="66" rx="8" fill="var(--surface)" stroke="var(--border-strong)" strokeOpacity="0.45" />
      <rect x="63" y="32" width="28" height="6" rx="3" fill="url(#empty-brand)" />
      <rect x="63" y="45" width="36" height="4" rx="2" fill="var(--border-strong)" opacity="0.5" />
      <rect x="63" y="54" width="28" height="4" rx="2" fill="var(--border-strong)" opacity="0.5" />
      <path d="M34 72h24l6 11h32l6-11h24v28a9 9 0 0 1-9 9H43a9 9 0 0 1-9-9z" fill="url(#empty-brand)" />
      <path d="M34 72h24l6 11h32l6-11h24" fill="none" stroke="#fff" strokeOpacity="0.45" strokeWidth="2" strokeLinejoin="round" />

      <circle cx="26" cy="40" r="4" fill="#f59e0b" />
      <circle cx="138" cy="66" r="3.5" fill="#06b6d4" />
      <circle cx="40" cy="20" r="3" fill="#ec4899" />
      <path d="M20 62v8m-4-4h8M140 20v8m-4-4h8" stroke="#f59e0b" strokeWidth="2.4" strokeLinecap="round" />

      <circle cx="115" cy="36" r="14" fill={badge.color} stroke="var(--surface)" strokeWidth="3" />
      {badge.icon}
    </svg>
  )
}
