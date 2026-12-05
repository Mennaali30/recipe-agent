import { useMutation } from '@tanstack/react-query'
import { useSession } from '@/features/auth'
import type { MealPlanIn, MealPlanOut, PlannedMeal } from '@/types/api'
import { mealPlansApi } from '../api/mealPlansApi'
import { useMealPlanStore } from '../mealPlanStore'

/**
 * Replanning keeps the order of the meals but (backend bug seen on the running server) renumbers
 * the days as if there were 3 meals a day. Each meal keeps the day / slot / meal type of the
 * position it replaces.
 */
export function keepPositions(previous: PlannedMeal[], next: MealPlanOut): MealPlanOut {
  return {
    ...next,
    meals: next.meals.map((m, i) => {
      const old = previous[i]
      return old ? { ...m, day: old.day, slot: old.slot, meal_type: old.meal_type } : m
    }),
  }
}

/**
 * The current user's plan and the actions on it:
 * generate (new plan), another (same request, next seed), cheaper (every meal),
 * replaceMeal (one position). Every call is a mutation; the result is kept in the store.
 */
export function useMealPlan() {
  const { user } = useSession()
  const userId = user?.user_id ?? ''
  const saved = useMealPlanStore((s) => s.byUser[userId])
  const save = useMealPlanStore((s) => s.save)

  const create = useMutation({
    mutationFn: (request: MealPlanIn) => mealPlansApi.create(request),
    onSuccess: (plan, request) => save(userId, request, plan),
  })

  const replan = useMutation({
    mutationFn: ({ positions, cheaper }: { positions: number[]; cheaper?: boolean }) => {
      if (!saved) throw new Error('no plan')
      const { request, plan } = saved
      return mealPlansApi.replan({
        plan: plan.meals.map((m) => ({ recipe_id: m.recipe_id, meal_type: m.meal_type })),
        replace: positions,
        cheaper,
        budget_egp: request.budget_egp,
        exclude: request.exclude,
        max_minutes: request.max_minutes,
        use_pantry: request.use_pantry,
        // a new seed each time, so replacing the same meal twice gives a different dish
        seed: Math.floor(Math.random() * 100_000),
      })
    },
    onSuccess: (next) => {
      if (saved) save(userId, saved.request, keepPositions(saved.plan.meals, next))
    },
  })

  return {
    saved,
    isBusy: create.isPending || replan.isPending,
    error: create.error ?? replan.error,
    /** which position is being replaced (to show a loader on that card) */
    replacing: replan.isPending ? replan.variables.positions : [],
    generate: (request: MealPlanIn) => create.mutate({ ...request, seed: request.seed ?? 0 }),
    another: () =>
      saved && create.mutate({ ...saved.request, seed: (saved.request.seed ?? 0) + 1 }),
    cheaper: () =>
      saved && replan.mutate({ positions: saved.plan.meals.map((_, i) => i), cheaper: true }),
    replaceMeal: (index: number) => replan.mutate({ positions: [index] }),
  }
}
