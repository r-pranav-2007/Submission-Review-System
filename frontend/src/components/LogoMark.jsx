// The app's mark: a document with a check, on an indigo tile. Original artwork.
export default function LogoMark({ size = 32, className = '' }) {
  return (
    <svg
      className={`logo-mark ${className}`.trim()}
      width={size}
      height={size}
      viewBox="0 0 32 32"
      aria-hidden="true"
      focusable="false"
    >
      <rect width="32" height="32" rx="8" fill="#4f46e5" />
      <path d="M10 7.5h8.5l4 4V24a1.5 1.5 0 0 1-1.5 1.5H10A1.5 1.5 0 0 1 8.5 24V9A1.5 1.5 0 0 1 10 7.5Z" fill="#fff" />
      <path d="M18.5 7.5v4h4" fill="#c7d2fe" />
      <path d="m12 18 2.6 2.6L20 15.2" fill="none" stroke="#4f46e5" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}
