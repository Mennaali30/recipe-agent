import { useEffect } from 'react'
import { useMediaQuery, usePrefersReducedMotion } from '@/hooks'

/** How each photo layer moves: mouse factor and scroll factor, and its base zoom. */
const LAYERS = {
  page: { mouse: 1, scroll: 1, scale: 1.06 },
  hero: { mouse: 2.2, scroll: -1.6, scale: 1.08 },
} as const

/**
 * 3D depth for the background: moves the `[data-parallax="page" | "hero"]` photo layers a
 * little with the mouse (eased) and with scroll. It writes the transform of those layers
 * only (not variables on <html>, which would restyle the whole page on every move).
 * Mouse devices only (none on touch screens), and off for reduced motion. Call it once.
 */
export function useParallax(): void {
  const reduce = usePrefersReducedMotion()
  const finePointer = useMediaQuery('(pointer: fine)')

  useEffect(() => {
    // phones/tablets: no parallax at all (a sliding background feels unsteady while scrolling)
    if (reduce || !finePointer) return
    let tx = 0
    let ty = 0
    let cx = 0
    let cy = 0
    let sy = 0
    let raf = 0

    const apply = () => {
      const mx = cx * -12
      const my = cy * -10
      for (const el of document.querySelectorAll<HTMLElement>('[data-parallax]')) {
        const l = LAYERS[el.dataset.parallax as keyof typeof LAYERS]
        if (!l) continue
        el.style.transform = `translate3d(${(mx * l.mouse).toFixed(2)}px, ${(my * l.mouse + sy * l.scroll).toFixed(2)}px, 0) scale(${l.scale})`
      }
    }
    const tick = () => {
      cx += (tx - cx) * 0.08
      cy += (ty - cy) * 0.08
      apply()
      raf = Math.abs(tx - cx) > 0.001 || Math.abs(ty - cy) > 0.001 ? requestAnimationFrame(tick) : 0
    }
    const onPointer = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      tx = (e.clientX / window.innerWidth - 0.5) * 2
      ty = (e.clientY / window.innerHeight - 0.5) * 2
      if (!raf) raf = requestAnimationFrame(tick)
    }
    const onScroll = () => {
      sy = Math.min(window.scrollY, 1600) * -0.06
      if (!raf) raf = requestAnimationFrame(tick)
    }

    window.addEventListener('pointermove', onPointer, { passive: true })
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('pointermove', onPointer)
      window.removeEventListener('scroll', onScroll)
      cancelAnimationFrame(raf)
    }
  }, [reduce, finePointer])
}
