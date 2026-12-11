import { Eye, EyeOff, Lock } from 'lucide-react'
import { useState } from 'react'
import InputWithIcon from './InputWithIcon.jsx'

export default function PasswordInput(props) {
  const [visible, setVisible] = useState(false)
  const Icon = visible ? EyeOff : Eye

  return (
    <InputWithIcon icon={Lock}>
      <input {...props} className="password-field" type={visible ? 'text' : 'password'} />
      <button
        type="button"
        className="icon-button password-toggle"
        aria-label={visible ? 'Hide password' : 'Show password'}
        aria-controls={props.id}
        onClick={() => setVisible((value) => !value)}
      >
        <Icon size={18} aria-hidden="true" />
      </button>
    </InputWithIcon>
  )
}
