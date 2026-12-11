const COLORS = ['#4f46e5', '#7c3aed', '#ec4899', '#06b6d4', '#f59e0b', '#10b981']

// A small confetti burst. Decoration only: the library loads on first use,
// any failure is ignored, and nothing happens under reduced motion.
export async function celebrate() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  try {
    const { default: confetti } = await import('canvas-confetti')
    confetti({
      particleCount: 48,
      spread: 75,
      startVelocity: 38,
      ticks: 140,
      origin: { y: 0.65 },
      colors: COLORS,
      disableForReducedMotion: true,
    })
  } catch {
    // No confetti, no problem.
  }
}
