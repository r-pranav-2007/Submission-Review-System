import { useEffect, useState } from 'react'
import { checkHealth } from '../api/health.js'

const LABELS = {
  checking: 'Checking status…',
  up: 'All systems operational',
  waking: 'Server waking up',
  down: 'Unavailable',
}

const RECHECK_MS = 30000

// A dot and a label for the backend's state, checked when it appears and, if
// the server was still waking up, once more after 30 seconds.
export default function ApiStatus() {
  const [status, setStatus] = useState('checking')

  useEffect(() => {
    const controller = new AbortController()
    let timer

    const check = async () => {
      const result = await checkHealth(controller.signal)
      if (result) setStatus(result)
      return result
    }

    check().then((result) => {
      if (result === 'waking') timer = setTimeout(check, RECHECK_MS)
    })

    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [])

  return (
    <p className={`api-status api-status-${status}`}>
      <span className="api-status-dot" aria-hidden="true" />
      <span className="sr-only">API status: </span>
      {LABELS[status]}
    </p>
  )
}
