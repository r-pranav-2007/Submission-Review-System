// Original artwork above the form's heading: a shield with a check for signing
// in, a person with a plus for registering, each with two accent strokes.
const ART = {
  signin: (
    <>
      <path d="M48 24c6 5 13 7 20 7v18c0 13-8 21-20 26-12-5-20-13-20-26V31c7 0 14-2 20-7Z" fill="var(--action-1)" />
      <path d="M48 24c6 5 13 7 20 7v18c0 13-8 21-20 26Z" fill="#000" fillOpacity="0.14" />
      <path d="m39 49 7 7 12-13" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  register: (
    <>
      <circle cx="46" cy="37" r="12" fill="var(--action-1)" />
      <path d="M24 70c0-11 9-18 22-18s22 7 22 18c0 2-1 3-3 3H27c-2 0-3-1-3-3Z" fill="var(--action-1)" />
      <circle cx="66" cy="64" r="12" fill="var(--action-1)" stroke="var(--surface)" strokeWidth="3.5" />
      <path d="M66 58.5v11M60.5 64h11" stroke="#fff" strokeWidth="3.2" strokeLinecap="round" />
    </>
  ),
}

export default function AuthIcon({ variant }) {
  return (
    <svg className="auth-icon" viewBox="0 0 120 96" aria-hidden="true" focusable="false">
      <circle cx="48" cy="48" r="44" fill="var(--primary-soft)" />
      {ART[variant]}
      <path d="m95 22 8-9M101 37l11-4" fill="none" stroke="var(--primary)" strokeWidth="3.5" strokeLinecap="round" />
    </svg>
  )
}
