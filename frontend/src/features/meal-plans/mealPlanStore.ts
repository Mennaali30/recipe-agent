import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { MealPlanIn, MealPlanOut } from '@/types/api'

export interface SavedPlan {
  request: MealPlanIn
  plan: MealPlanOut
  /** shopping items ticked off, by identity + unit */
  bought: string[]
  savedAt: number
}

interface MealPlanState {
  byUser: Record<string, SavedPlan | undefined>
  save: (userId: string, request: MealPlanIn, plan: MealPlanOut) => void
  toggleBought: (userId: string, key: string) => void
  clear: (userId: string) => void
}

/**
 * The backend does not store plans ("the UI keeps it"), so the last plan of each user is kept
 * here, in this browser, so leaving the page does not lose it.
 */
export const useMealPlanStore = create<MealPlanState>()(
  persist(
    (set) => ({
      byUser: {},
      save: (userId, request, plan) =>
        set((s) => ({
          byUser: { ...s.byUser, [userId]: { request, plan, bought: [], savedAt: Date.now() } },
        })),
      toggleBought: (userId, key) =>
        set((s) => {
          const saved = s.byUser[userId]
          if (!saved) return s
          const bought = saved.bought.includes(key)
            ? saved.bought.filter((k) => k !== key)
            : [...saved.bought, key]
          return { byUser: { ...s.byUser, [userId]: { ...saved, bought } } }
        }),
      clear: (userId) => set((s) => ({ byUser: { ...s.byUser, [userId]: undefined } })),
    }),
    { name: 'mk.mealplans', version: 1 },
  ),
)
