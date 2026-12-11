import { useEffect, useRef, useState } from 'react'
import { useMediaQuery } from './useMediaQuery.js'

// Counts from the previous value up (or down) to `target`. With
// prefers-reduced-motion it shows the target at once.
export function useCountUp(target, duration = 700) {
  const reduceMotion = useMediaQuery('(prefers-reduced-motion: reduce)')
  const [value, setValue] = useState(0)
  const fromRef = useRef(0)

  useEffect(() => {
    if (reduceMotion) return undefined
    const from = fromRef.current
    const start = performance.now()
    let frame

    const step = (now) => {
      const progress = Math.min(1, (now - start) / duration)
      const eased = 1 - (1 - progress) ** 3
      const next = Math.round(from + (target - from) * eased)
      fromRef.current = next
      setValue(next)
      if (progress < 1) frame = requestAnimationFrame(step)
    }

    frame = requestAnimationFrame(step)
    return () => cancelAnimationFrame(frame)
  }, [target, duration, reduceMotion])

  return reduceMotion ? target : value
}
