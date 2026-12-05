import { useMediaQuery } from '@/hooks'
import { useThemeStore } from './themeStore'

export type ResolvedTheme = 'light' | 'dark'

/** The theme actually shown: the saved choice, or the system setting when the choice is "system". */
export function useResolvedTheme(): ResolvedTheme {
  const preference = useThemeStore((s) => s.preference)
  const systemDark = useMediaQuery('(prefers-color-scheme: dark)')
  if (preference === 'system') return systemDark ? 'dark' : 'light'
  return preference
}
