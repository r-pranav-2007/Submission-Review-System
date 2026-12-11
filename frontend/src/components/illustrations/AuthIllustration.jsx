// Original artwork for the sign-in panel: a review card with a comment and
// the two decisions. Drawn for the gradient panel in both themes.
export default function AuthIllustration() {
  return (
    <svg className="auth-art" viewBox="0 0 360 240" aria-hidden="true" focusable="false">
      <rect x="40" y="26" width="280" height="168" rx="18" fill="#fff" fillOpacity="0.1" stroke="#fff" strokeOpacity="0.25" />
      <rect x="62" y="50" width="34" height="34" rx="9" fill="#fff" fillOpacity="0.9" />
      <path d="M72 59h10l5 5v12H72z" fill="none" stroke="#4f46e5" strokeWidth="2.2" strokeLinejoin="round" />
      <rect x="108" y="54" width="120" height="9" rx="4.5" fill="#fff" fillOpacity="0.85" />
      <rect x="108" y="71" width="76" height="7" rx="3.5" fill="#fff" fillOpacity="0.45" />
      <rect x="62" y="100" width="236" height="7" rx="3.5" fill="#fff" fillOpacity="0.3" />
      <rect x="62" y="114" width="196" height="7" rx="3.5" fill="#fff" fillOpacity="0.3" />

      <g className="auth-art-pop">
        <rect x="62" y="140" width="104" height="32" rx="10" fill="#10b981" />
        <path d="m78 156 5 5 9-10" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
        <rect x="100" y="152" width="50" height="8" rx="4" fill="#fff" fillOpacity="0.9" />
      </g>
      <g className="auth-art-pop auth-art-pop-2">
        <rect x="176" y="140" width="104" height="32" rx="10" fill="#fff" fillOpacity="0.16" stroke="#fff" strokeOpacity="0.4" />
        <path d="m192 150 12 12m0-12-12 12" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" />
        <rect x="214" y="152" width="50" height="8" rx="4" fill="#fff" fillOpacity="0.7" />
      </g>

      <g className="hero-float">
        <path d="M250 8h82a12 12 0 0 1 12 12v30a12 12 0 0 1-12 12h-56l-14 12V62h-12a12 12 0 0 1-12-12V20a12 12 0 0 1 12-12Z" fill="#fff" />
        <rect x="252" y="24" width="74" height="7" rx="3.5" fill="#6366f1" fillOpacity="0.7" />
        <rect x="252" y="38" width="50" height="7" rx="3.5" fill="#6366f1" fillOpacity="0.4" />
      </g>
    </svg>
  )
}
