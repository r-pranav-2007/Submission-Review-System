import { useEffect, useRef } from 'react'

const CAN_HOVER = '(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)'

// Light that follows the mouse over the element it is placed in: a soft glow
// and a lit border, plus one slow sheen on first view. Decoration only. The
// position goes straight to CSS variables, so moving never re-renders React.
export default function BannerGlow() {
  const ref = useRef(null)

  useEffect(() => {
    const glow = ref.current
    const banner = glow.parentElement
    const canHover = window.matchMedia(CAN_HOVER)
    let frame = 0
    let x = 0
    let y = 0

    const paint = () => {
      frame = 0
      const rect = glow.getBoundingClientRect()
      glow.style.setProperty('--mx', `${x - rect.left}px`)
      glow.style.setProperty('--my', `${y - rect.top}px`)
    }

    // At most one update per frame, however fast the mouse moves.
    const handleMove = (event) => {
      if (event.pointerType === 'touch' || !canHover.matches) return
      x = event.clientX
      y = event.clientY
      glow.classList.add('is-lit')
      if (!frame) frame = requestAnimationFrame(paint)
    }

    const handleLeave = () => glow.classList.remove('is-lit')

    banner.addEventListener('pointerenter', handleMove)
    banner.addEventListener('pointermove', handleMove)
    banner.addEventListener('pointerleave', handleLeave)
    return () => {
      cancelAnimationFrame(frame)
      banner.removeEventListener('pointerenter', handleMove)
      banner.removeEventListener('pointermove', handleMove)
      banner.removeEventListener('pointerleave', handleLeave)
    }
  }, [])

  return (
    <div ref={ref} className="banner-glow" aria-hidden="true">
      <span className="banner-sheen" />
    </div>
  )
}
