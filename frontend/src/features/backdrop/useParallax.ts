import { useEffect } from 'react'
import { useMediaQuery, usePrefersReducedMotion } from '@/hooks'

/**
 * 3D depth for the background: writes --mk-mx / --mk-my (mouse, eased) and --mk-sy (scroll)
 * on <html>, which the photo layers read in their transform. Mouse only, never on touch,
 * and off for reduced motion. Call it once.
 */
export function useParallax(): void {
  const reduce = usePrefersReducedMotion()
  const finePointer = useMediaQuery('(pointer: fine)')

  useEffect(() => {
    if (reduce) return
    const root = document.documentElement.style
    let tx = 0
    let ty = 0
    let cx = 0
    let cy = 0
    let raf = 0
    let scrollRaf = 0

    const tick = () => {
      cx += (tx - cx) * 0.08
      cy += (ty - cy) * 0.08
      root.setProperty('--mk-mx', `${(cx * -12).toFixed(2)}px`)
      root.setProperty('--mk-my', `${(cy * -10).toFixed(2)}px`)
      raf = Math.abs(tx - cx) > 0.001 || Math.abs(ty - cy) > 0.001 ? requestAnimationFrame(tick) : 0
    }
    const onPointer = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      tx = (e.clientX / window.innerWidth - 0.5) * 2
      ty = (e.clientY / window.innerHeight - 0.5) * 2
      if (!raf) raf = requestAnimationFrame(tick)
    }
    const onScroll = () => {
      if (scrollRaf) return
      scrollRaf = requestAnimationFrame(() => {
        root.setProperty('--mk-sy', `${(Math.min(window.scrollY, 1600) * -0.06).toFixed(1)}px`)
        scrollRaf = 0
      })
    }

    if (finePointer) window.addEventListener('pointermove', onPointer, { passive: true })
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('pointermove', onPointer)
      window.removeEventListener('scroll', onScroll)
      cancelAnimationFrame(raf)
      cancelAnimationFrame(scrollRaf)
      root.removeProperty('--mk-mx')
      root.removeProperty('--mk-my')
      root.removeProperty('--mk-sy')
    }
  }, [reduce, finePointer])
}
