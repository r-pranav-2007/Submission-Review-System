// Original artwork for empty states: an open tray with a document, and a
// small badge that changes with the situation.
const BADGES = {
  empty: (
    <path d="M100 26v12m-6-6h12" stroke="var(--on-primary)" strokeWidth="2.4" strokeLinecap="round" />
  ),
  done: (
    <path d="m94.5 32 4 4 7-7.5" fill="none" stroke="var(--on-primary)" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
  ),
  filter: <path d="M93 27h14l-5.5 6.5V39l-3-1.6v-3.9z" fill="var(--on-primary)" />,
  search: (
    <g fill="none" stroke="var(--on-primary)" strokeWidth="2.2" strokeLinecap="round">
      <circle cx="98.5" cy="30.5" r="4.5" />
      <path d="m102 34 3.5 3.5" />
    </g>
  ),
}

export default function EmptyIllustration({ variant = 'empty' }) {
  return (
    <svg className="empty-art" viewBox="0 0 140 110" aria-hidden="true" focusable="false">
      <ellipse cx="70" cy="98" rx="48" ry="6" fill="var(--surface-2)" />
      <rect x="44" y="18" width="52" height="62" rx="8" fill="var(--surface)" stroke="var(--border-strong)" strokeOpacity="0.5" />
      <rect x="53" y="30" width="26" height="5" rx="2.5" fill="var(--primary)" fillOpacity="0.55" />
      <rect x="53" y="41" width="34" height="4" rx="2" fill="var(--border)" />
      <rect x="53" y="50" width="28" height="4" rx="2" fill="var(--border)" />
      <path d="M26 62h22l6 10h32l6-10h22v24a8 8 0 0 1-8 8H34a8 8 0 0 1-8-8z" fill="var(--primary-soft)" stroke="var(--primary)" strokeOpacity="0.45" />
      <circle cx="100" cy="32" r="12" fill="var(--primary)" />
      {BADGES[variant] ?? BADGES.empty}
    </svg>
  )
}
