import { useMutation } from '@tanstack/react-query'
import { useSession } from '@/features/auth'
import type { BusinessPlanIn } from '@/types/api'
import { businessApi } from '../api/businessApi'
import { emptyDraft, useBusinessStore, type BusinessDraft } from '../businessStore'

export function toRequest(d: BusinessDraft): BusinessPlanIn {
  return {
    items: d.dishes.map((dish) => ({
      recipe: { recipe_id: dish.recipe_id },
      meals: dish.meals,
      selling_price_per_meal: dish.price,
    })),
    target_margin_pct: d.targetMargin,
    fixed_costs_egp: d.fixedCosts,
    extra_expenses: d.expenses
      .filter((e) => e.name.trim() && e.amount >= 0)
      .map((e) => ({ name: e.name.trim(), amount_egp: e.amount, basis: e.basis })),
    use_pantry: d.usePantry,
  }
}

/** The current user's menu draft, a typed `update`, and `calculate` (POST /business/plan). */
export function useBusinessPlan() {
  const { user } = useSession()
  const userId = user?.user_id ?? ''
  const draft = useBusinessStore((s) => s.byUser[userId]) ?? emptyDraft
  const updateStore = useBusinessStore((s) => s.update)
  const update = (patch: Partial<BusinessDraft>) => updateStore(userId, patch)

  const calc = useMutation({
    mutationFn: (d: BusinessDraft) => businessApi.plan(toRequest(d)),
    onSuccess: (result) => updateStore(userId, { result }),
  })

  return {
    draft,
    update,
    calculate: () => calc.mutate(draft),
    isCalculating: calc.isPending,
    error: calc.error,
  }
}
