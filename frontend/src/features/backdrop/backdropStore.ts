import { create } from 'zustand'
import { BACKDROPS } from './backgrounds'

interface BackdropState {
  index: number
  /** bumps on every manual pick so the rotation timer restarts */
  pickedAt: number
  next: () => void
  pick: (index: number) => void
}

/** Which background photo is showing. Shared by the page background, the hero and the picker. */
export const useBackdropStore = create<BackdropState>()((set) => ({
  index: 0,
  pickedAt: 0,
  next: () => set((s) => ({ index: (s.index + 1) % BACKDROPS.length })),
  pick: (index) => set({ index, pickedAt: Date.now() }),
}))
