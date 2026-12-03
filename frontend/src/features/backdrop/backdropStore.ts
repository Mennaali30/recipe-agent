import { create } from 'zustand'
import { BACKDROPS } from './backgrounds'

interface BackdropState {
  index: number
  next: () => void
}

/** Which background photo is showing. Shared by the page background and the heroes. */
export const useBackdropStore = create<BackdropState>()((set) => ({
  index: 0,
  next: () => set((s) => ({ index: (s.index + 1) % BACKDROPS.length })),
}))
