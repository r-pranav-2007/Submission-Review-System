import { useState } from 'react'
import { greetingFor } from '../utils/greeting.js'

// "Good morning, Pranav 👋", read once when the page opens.
export default function Greeting({ name = '' }) {
  const [greeting] = useState(() => greetingFor(new Date()))
  const firstName = name.trim().split(/\s+/)[0] || 'there'

  return (
    <>
      {greeting.text}, <span className="gradient-text">{firstName}</span>{' '}
      <span aria-hidden="true">{greeting.emoji}</span>
    </>
  )
}
