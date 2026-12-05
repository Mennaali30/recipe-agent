import { useEffect } from 'react'
import { useResolvedTheme } from './useResolvedTheme'

/**
 * Keeps `data-theme` on <html> in line with the resolved theme. Renders nothing.
 * (Syncing React state to the DOM is exactly what an effect is for.)
 */
export function ThemeSync() {
  const theme = useResolvedTheme()
  useEffect(() => {
    document.documentElement.dataset.theme = theme
  }, [theme])
  return null
}
