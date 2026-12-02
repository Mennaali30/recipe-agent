import { useEffect } from 'react'
import { usePrefersReducedMotion } from '@/hooks'
import { useBackdropStore } from './backdropStore'
import { ROTATE_MS } from './backgrounds'

/**
 * Moves to the next background photo every ROTATE_MS. Pauses while the tab is hidden,
 * restarts after a manual pick, and stays still for users who prefer reduced motion.
 * Call it once, high in the tree.
 */
export function useBackdropRotation(): void {
  const reduce = usePrefersReducedMotion()
  const pickedAt = useBackdropStore((s) => s.pickedAt)

  useEffect(() => {
    if (reduce) return
    let timer: number | undefined
    const start = () => {
      window.clearInterval(timer)
      timer = window.setInterval(() => useBackdropStore.getState().next(), ROTATE_MS)
    }
    const onVisibility = () => (document.hidden ? window.clearInterval(timer) : start())
    start()
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      window.clearInterval(timer)
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [reduce, pickedAt])
}
