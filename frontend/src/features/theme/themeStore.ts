import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export type ThemePreference = 'light' | 'dark' | 'system'

interface ThemeState {
  preference: ThemePreference
  setPreference: (preference: ThemePreference) => void
}

/**
 * Saved theme choice. The key and shape are read by the inline script in index.html
 * (before React loads), so keep `mk.theme` and `state.preference` in sync with it.
 */
export const useThemeStore = create<ThemeState>()(
  persist(
    (set) => ({
      preference: 'system',
      setPreference: (preference) => set({ preference }),
    }),
    { name: 'mk.theme', version: 1 },
  ),
)
