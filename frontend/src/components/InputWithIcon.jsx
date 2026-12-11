// An input with a decorative icon inside its left edge. `children` is the input.
export default function InputWithIcon({ icon: Icon, children }) {
  return (
    <div className="input-icon">
      <Icon size={18} aria-hidden="true" />
      {children}
    </div>
  )
}
