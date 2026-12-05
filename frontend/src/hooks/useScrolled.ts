import { useSyncExternalStore } from 'react'

const subscribe = (onChange: () => void) => {
  window.addEventListener('scroll', onChange, { passive: true })
  return () => window.removeEventListener('scroll', onChange)
}

/**
 * True once the page is scrolled past `threshold` px. Re-renders only when that flips,
 * not on every scroll event (the snapshot is a boolean).
 *
 * @example const compact = useScrolled(24)
 */
export function useScrolled(threshold = 24): boolean {
  return useSyncExternalStore(
    subscribe,
    () => window.scrollY > threshold,
    () => false,
  )
}
