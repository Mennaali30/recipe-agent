import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { BusinessPlan, ExpenseBasis } from '@/types/api'

export interface MenuDish {
  recipe_id: string
  name: string
  meals: number
  /** null = not sold (or not priced yet) */
  price: number | null
}

export interface Expense {
  id: string
  name: string
  amount: number
  basis: ExpenseBasis
}

export interface BusinessDraft {
  dishes: MenuDish[]
  targetMargin: number | null
  fixedCosts: number
  expenses: Expense[]
  usePantry: boolean
  result: BusinessPlan | null
}

export const emptyDraft: BusinessDraft = {
  dishes: [],
  targetMargin: 30,
  fixedCosts: 0,
  expenses: [],
  usePantry: false,
  result: null,
}

interface BusinessState {
  byUser: Record<string, BusinessDraft | undefined>
  update: (userId: string, patch: Partial<BusinessDraft>) => void
}

/**
 * The menu being priced. The backend does not save menus yet ("not in version 1"), so the draft
 * and its last result are kept per user in this browser.
 */
export const useBusinessStore = create<BusinessState>()(
  persist(
    (set) => ({
      byUser: {},
      update: (userId, patch) =>
        set((s) => ({
          byUser: { ...s.byUser, [userId]: { ...(s.byUser[userId] ?? emptyDraft), ...patch } },
        })),
    }),
    { name: 'mk.business', version: 1 },
  ),
)
