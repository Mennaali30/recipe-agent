import { useSyncExternalStore } from 'react'

/**
 * Live result of a CSS media query.
 * @example const isWide = useMediaQuery('(min-width: 1024px)')
 */
export function useMediaQuery(query: string, serverFallback = false): boolean {
  return useSyncExternalStore(
    (onChange) => {
      const mql = window.matchMedia(query)
      mql.addEventListener('change', onChange)
      return () => mql.removeEventListener('change', onChange)
    },
    () => window.matchMedia(query).matches,
    () => serverFallback,
  )
}

/** True when the user asked the system for less motion. Animations must respect it. */
export function usePrefersReducedMotion(): boolean {
  return useMediaQuery('(prefers-reduced-motion: reduce)')
}
