import { delay, http, HttpResponse } from 'msw'
import type {
  MealPlanIn,
  MealPlanOut,
  MealType,
  PlannedMeal,
  ReplanIn,
  ShoppingList,
} from '@/types/api'
import { MOCK_RECIPES, type MockRecipe } from '../data/recipes'
import { api, apiError, bearerUser } from '../utils'
import { isExcluded } from './recipes'
import { allergiesOf } from './profile'

const SLOTS: Record<number, MealType[]> = {
  1: ['lunch'],
  2: ['breakfast', 'dinner'],
  3: ['breakfast', 'lunch', 'dinner'],
}
const egyptian = () => MOCK_RECIPES.filter((r) => typeof r.recipe_id === 'string' && r.cost)
const perMeal = (r: MockRecipe) => ({
  lo: (r.cost?.low ?? 0) / r.servings,
  hi: (r.cost?.high ?? 0) / r.servings,
})

function meal(
  r: MockRecipe,
  slot: number,
  day: number,
  type: MealType,
  repeat: boolean,
): PlannedMeal {
  const { lo, hi } = perMeal(r)
  return {
    slot,
    day,
    meal_type: type,
    recipe_id: String(r.recipe_id),
    name: r.name,
    category: r.category,
    total_minutes: r.total_minutes,
    cost_low_egp: lo,
    cost_high_egp: hi,
    price_complete: !r.cost?.unpriced.length,
    unpriced: r.cost?.unpriced ?? [],
    repeat,
  }
}

function shopping(meals: PlannedMeal[]): ShoppingList {
  const items = meals.flatMap((m) => {
    const r = MOCK_RECIPES.find((x) => x.recipe_id === m.recipe_id)
    return (r?.ingredients ?? [])
      .filter((i) => !i.pantry)
      .map((i) => ({
        name: i.name,
        identity: i.keys[1] ?? i.name,
        category: 'produce',
        unit: 'g',
        needed: 100,
        in_pantry: 0,
        to_buy: 100,
        est_cost_egp: i.cost,
        price_status: 'verified' as const,
        price_source: 'wfp',
        price_reliability: 'high',
        price_date: '2026-11-24',
        quantity_status: 'verified' as const,
        to_taste: false,
        note: '',
      }))
  })
  const unique = [...new Map(items.map((i) => [i.identity, i])).values()]
  const total = unique.reduce((s, i) => s + (i.est_cost_egp ?? 0), 0)
  return {
    items: unique,
    estimated_total_egp: total,
    total_complete: true,
    unpriced: [],
    unknown_quantities: [],
    price_status: 'verified',
    currency: 'EGP',
    low_egp: total * 0.9,
    high_egp: total * 1.1,
    price_label: 'market',
    stale_prices: false,
  }
}

function finish(
  meals: PlannedMeal[],
  budget: number | null | undefined,
  exclusions: string[],
): MealPlanOut {
  const lo = meals.reduce((s, m) => s + (m.cost_low_egp ?? 0), 0)
  const hi = meals.reduce((s, m) => s + (m.cost_high_egp ?? 0), 0)
  return {
    meals,
    repeats: meals.filter((m) => m.repeat).length,
    suggestions: [],
    total_low_egp: lo,
    total_high_egp: hi,
    budget_egp: budget ?? null,
    budget_status:
      budget == null
        ? null
        : hi <= budget
          ? 'within_budget'
          : lo <= budget
            ? 'might_exceed'
            : 'over_budget',
    partial_cost: meals.some((m) => !m.price_complete),
    partial_cost_recipes: meals.filter((m) => !m.price_complete).map((m) => m.name),
    applied_exclusions: exclusions,
    shopping: shopping(meals),
    currency: 'EGP',
  }
}

export const mealPlanHandlers = [
  http.post(api('/meal-plans'), async ({ request }) => {
    await delay()
    const uid = bearerUser(request)
    if (!uid) return apiError(401, 'unauthorized', 'login required')
    const body = (await request.json()) as MealPlanIn
    if (!body.meals && !(body.days && body.meals_per_day))
      return apiError(422, 'invalid_request', 'give meals, or days (1-7) with meals_per_day (1-3)')
    const excl = [...new Set([...allergiesOf(uid), ...(body.exclude ?? [])])]
    const pool = egyptian().filter(
      (r) => !isExcluded(r, excl) && (!body.max_minutes || r.total_minutes <= body.max_minutes),
    )
    if (!pool.length) return apiError(409, 'conflict', 'no recipe fits the allergies and limits')
    const types: { day: number; type: MealType }[] = body.meals
      ? Array.from({ length: body.meals }, (_, i) => ({ day: Math.floor(i / 3) + 1, type: 'meal' }))
      : Array.from({ length: body.days ?? 1 }, (_, d) =>
          (SLOTS[body.meals_per_day ?? 1] ?? ['lunch']).map((type) => ({ day: d + 1, type })),
        ).flat()
    const offset = body.seed ?? 0
    const meals = types.map((t, i) => {
      const r = pool[(i + offset) % pool.length] as MockRecipe
      return meal(r, i + 1, t.day, t.type, i >= pool.length)
    })
    return HttpResponse.json(finish(meals, body.budget_egp, excl))
  }),

  http.post(api('/meal-plans/replan'), async ({ request }) => {
    await delay()
    const uid = bearerUser(request)
    if (!uid) return apiError(401, 'unauthorized', 'login required')
    const body = (await request.json()) as ReplanIn
    const excl = [...new Set([...allergiesOf(uid), ...(body.exclude ?? [])])]
    const pool = egyptian().filter((r) => !isExcluded(r, excl))
    const used = new Set(body.plan.map((p) => p.recipe_id))
    const meals = body.plan.map((p, i) => {
      let r = MOCK_RECIPES.find((x) => x.recipe_id === p.recipe_id) as MockRecipe
      if (body.replace.includes(i)) {
        const options = pool.filter(
          (x) => !used.has(String(x.recipe_id)) && (!body.cheaper || perMeal(x).hi < perMeal(r).hi),
        )
        if (options[0]) {
          r = options[0]
          used.add(String(r.recipe_id))
        }
      }
      // the real backend renumbers days as if there were 3 meals a day (bug kept on purpose)
      return meal(r, i + 1, Math.floor(i / 3) + 1, p.meal_type, false)
    })
    const out = finish(meals, body.budget_egp, excl)
    // like the backend: a meal with no other option stays, with a suggestion saying so
    body.replace.forEach((pos) => {
      if (typeof pos === 'number' && meals[pos]?.recipe_id === body.plan[pos]?.recipe_id)
        out.suggestions.push({
          code: 'no_other_recipe',
          message_ar: `مفيش وصفة تانية تناسب الوجبة رقم ${pos + 1}.`,
          message_en: `No other recipe fits meal ${pos + 1}.`,
          position: pos,
        })
    })
    return HttpResponse.json(out)
  }),
]
