import { Moon, Sun } from 'lucide-react'
import { IconButton } from '@/components/ui'
import { useThemeStore } from './themeStore'
import { useResolvedTheme } from './useResolvedTheme'

/** Switches between light and dark. Shows the icon of the theme you would switch to. */
export function ThemeToggle({ className }: { className?: string }) {
  const theme = useResolvedTheme()
  const setPreference = useThemeStore((s) => s.setPreference)
  const isDark = theme === 'dark'

  return (
    <IconButton
      className={className}
      label={isDark ? 'الوضع الفاتح' : 'الوضع الغامق'}
      onClick={() => setPreference(isDark ? 'light' : 'dark')}
    >
      {isDark ? <Sun /> : <Moon />}
    </IconButton>
  )
}
