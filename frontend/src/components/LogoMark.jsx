// The brand logo. Next to the "Submission Review" text it is decoration; shown
// alone, pass label so it is announced. Width and height are set so the page
// does not shift while the image loads.
export default function LogoMark({ size = 32, label, className = '' }) {
  return (
    <img
      className={`logo-mark ${className}`.trim()}
      src="/logo.png"
      width={size}
      height={size}
      style={{ '--logo-size': `${size}px` }}
      {...(label ? { alt: label } : { alt: '', 'aria-hidden': 'true' })}
      decoding="async"
    />
  )
}
