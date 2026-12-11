// Original artwork for empty states: an open tray with a document and a
// small badge whose icon and colour change with the situation.
const BADGES = {
  empty: {
    color: '#4f46e5',
    icon: <path d="M115 30v12m-6-6h12" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" />,
  },
  done: {
    color: '#047857',
    icon: (
      <path d="m109 36 4.5 4.5 8-8.5" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
    ),
  },
  filter: {
    color: '#4f46e5',
    icon: <path d="M108 30.5h14l-5.5 6.5v5.5l-3-1.6V37z" fill="#fff" />,
  },
  search: {
    color: '#4f46e5',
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
      <circle cx="80" cy="60" r="56" fill="var(--primary)" opacity="0.07" />
      <ellipse cx="80" cy="113" rx="50" ry="5" fill="var(--primary)" opacity="0.1" />

      <g transform="rotate(-7 70 50)">
        <rect x="46" y="24" width="54" height="62" rx="8" fill="var(--primary)" fillOpacity="0.12" />
      </g>
      <rect x="54" y="20" width="54" height="66" rx="8" fill="var(--surface)" stroke="var(--border-strong)" strokeOpacity="0.45" />
      <rect x="63" y="32" width="28" height="6" rx="3" fill="var(--primary)" fillOpacity="0.5" />
      <rect x="63" y="45" width="36" height="4" rx="2" fill="var(--border-strong)" opacity="0.5" />
      <rect x="63" y="54" width="28" height="4" rx="2" fill="var(--border-strong)" opacity="0.5" />
      <path d="M34 72h24l6 11h32l6-11h24v28a9 9 0 0 1-9 9H43a9 9 0 0 1-9-9z" fill="color-mix(in srgb, var(--primary) 16%, var(--surface))" stroke="var(--primary)" strokeOpacity="0.4" />

      <circle cx="115" cy="36" r="14" fill={badge.color} stroke="var(--surface)" strokeWidth="3" />
      {badge.icon}
    </svg>
  )
}
