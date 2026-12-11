import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

// Scrolls to the section named in the URL's hash and moves focus there, as a
// native anchor would; the router does neither. `key` is new on every click, so
// following the same link twice works.
export function useHashScroll() {
  const { hash, key } = useLocation()

  useEffect(() => {
    if (!hash) return
    const target = document.getElementById(hash.slice(1))
    if (!target) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    target.focus({ preventScroll: true })
    target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' })
  }, [hash, key])
}
