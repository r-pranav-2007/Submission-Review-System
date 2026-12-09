import { useCallback, useState } from 'react'

// After this long a request is probably waiting for the sleeping backend to start.
export const SLOW_REQUEST_MS = 5000

// `slow` turns true when a tracked request is still pending after `delay` ms,
// and back to false when it settles.
export function useSlowRequest(delay = SLOW_REQUEST_MS) {
  const [slow, setSlow] = useState(false)

  const track = useCallback(
    async (request) => {
      const timer = setTimeout(() => setSlow(true), delay)
      try {
        return await request
      } finally {
        clearTimeout(timer)
        setSlow(false)
      }
    },
    [delay],
  )

  return [slow, track]
}
