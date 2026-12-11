import { useEffect, useState } from 'react'
import { checkHealth } from '../api/health.js'

const LABELS = {
  checking: 'Checking status…',
  up: 'All systems operational',
  waking: 'Server waking up',
  down: 'Unavailable',
}

// A dot and a label for the backend's state, checked once when it appears.
export default function ApiStatus() {
  const [status, setStatus] = useState('checking')

  useEffect(() => {
    const controller = new AbortController()
    checkHealth(controller.signal).then((result) => {
      if (result) setStatus(result)
    })
    return () => controller.abort()
  }, [])

  return (
    <p className={`api-status api-status-${status}`}>
      <span className="api-status-dot" aria-hidden="true" />
      <span className="sr-only">API status: </span>
      {LABELS[status]}
    </p>
  )
}
