import { CircleCheck, FilePen, ShieldCheck } from 'lucide-react'

const ROLES = [
  {
    value: 'CONTRIBUTOR',
    icon: FilePen,
    label: 'Contributor',
    text: 'Submit work and improve it with feedback',
  },
  {
    value: 'REVIEWER',
    icon: ShieldCheck,
    label: 'Reviewer',
    text: 'Approve or reject submissions (invite code required)',
  },
]

// The role choice as two cards. They are native radio buttons underneath, so
// the arrow keys, Tab and screen readers work as usual.
export default function RoleOptions({ value, onChange, error }) {
  return (
    <fieldset className="field role-field">
      <legend>Role</legend>
      <div className="role-options">
        {ROLES.map((role) => (
          <label key={role.value} className="role-option">
            <input
              type="radio"
              name="role"
              value={role.value}
              checked={value === role.value}
              onChange={onChange}
            />
            <CircleCheck className="role-option-check" size={18} aria-hidden="true" />
            <role.icon className="role-option-icon" size={20} aria-hidden="true" />
            <span className="role-option-label">{role.label}</span>
            <span className="role-option-text">{role.text}</span>
          </label>
        ))}
      </div>
      {error && <p className="field-error">{error}</p>}
    </fieldset>
  )
}
