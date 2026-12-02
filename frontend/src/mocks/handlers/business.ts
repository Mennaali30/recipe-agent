import { delay, http, HttpResponse } from 'msw'
import type { BreakEven, BreakEvenIn, BusinessPlan, BusinessPlanIn, MenuLine } from '@/types/api'
import { MOCK_RECIPES } from '../data/recipes'
import { api, apiError, bearerUser } from '../utils'

/** Same rules as services/business.py, as seen on the running server. */
function breakEven(fixed: number, price: number | null, cost: number | null): BreakEven {
  if (price == null || cost == null)
    return {
      fixed_costs_egp: fixed,
      contribution_per_meal_egp: null,
      meals_needed: null,
      note: 'break-even needs every meal priced and every cost known',
      currency: 'EGP',
    }
  const contribution = price - cost
  if (contribution <= 0)
    return {
      fixed_costs_egp: fixed,
      contribution_per_meal_egp: contribution,
      meals_needed: null,
      note: 'each meal sells at or below its cost, so the fixed costs are never covered; raise the price or lower the cost',
      currency: 'EGP',
    }
  return {
    fixed_costs_egp: fixed,
    contribution_per_meal_egp: contribution,
    meals_needed: Math.ceil(fixed / contribution),
    note: '',
    currency: 'EGP',
  }
}

export const businessHandlers = [
  http.post(api('/business/plan'), async ({ request }) => {
    await delay()
    if (!bearerUser(request)) return apiError(401, 'unauthorized', 'login required')
    const body = (await request.json()) as BusinessPlanIn
    const menu: MenuLine[] = []
    for (const it of body.items) {
      const r = MOCK_RECIPES.find((x) => x.recipe_id === it.recipe.recipe_id)
      if (!r?.cost) return apiError(404, 'not_found', `unknown recipe ${it.recipe.recipe_id}`)
      const perMeal = (r.cost.low + r.cost.high) / 2 / r.servings
      const cost = perMeal * it.meals
      const complete = r.cost.unpriced.length === 0
      const price = it.selling_price_per_meal ?? null
      const revenue = price == null ? null : price * it.meals
      const margin = price == null || !complete ? null : ((price - perMeal) / price) * 100
      menu.push({
        recipe: r.name,
        recipe_id: String(r.recipe_id),
        asked_name: null,
        meals: it.meals,
        scale_factor: it.meals / r.servings,
        cost_egp: cost,
        cost_per_meal_egp: perMeal,
        selling_price_per_meal_egp: price,
        revenue_egp: revenue,
        gross_profit_egp: revenue == null || !complete ? null : revenue - cost,
        margin_pct: margin,
        suggested_price_egp:
          body.target_margin_pct == null || !complete
            ? null
            : perMeal / (1 - body.target_margin_pct / 100),
        cost_complete: complete,
        unpriced: r.cost.unpriced,
        status: 'estimated',
        notes: [],
      })
    }
    const meals = menu.reduce((s, m) => s + m.meals, 0)
    const extras = (body.extra_expenses ?? []).reduce(
      (s, e) => s + (e.basis === 'per_meal' ? e.amount_egp * meals : e.amount_egp),
      0,
    )
    const ingredient = menu.reduce((s, m) => s + (m.cost_egp ?? 0), 0)
    const total = ingredient + extras
    const complete = menu.every((m) => m.cost_complete)
    const priced = menu.filter((m) => m.selling_price_per_meal_egp != null)
    const revenue = priced.length ? priced.reduce((s, m) => s + (m.revenue_egp ?? 0), 0) : null
    const allPriced = priced.length === menu.length
    const notes = [
      ...(allPriced
        ? []
        : ['some meals have no selling price, so revenue covers the priced meals only']),
      ...(complete
        ? []
        : ['profit and margin not given: the cost is incomplete, so they would be too high']),
    ]
    const out: BusinessPlan = {
      meals,
      menu,
      ingredient_cost_egp: ingredient,
      extras_egp: extras,
      total_cost_egp: total,
      cost_per_meal_egp: total / meals,
      priced_meals: priced.reduce((s, m) => s + m.meals, 0),
      revenue_egp: revenue,
      gross_profit_egp: complete && revenue != null ? revenue - total : null,
      margin_pct: complete && revenue ? ((revenue - total) / revenue) * 100 : null,
      cost_complete: complete,
      unpriced: menu.flatMap((m) => m.unpriced.map((u) => `${m.recipe}: ${u}`)),
      status: 'estimated',
      target_margin_pct: body.target_margin_pct ?? null,
      break_even: body.fixed_costs_egp
        ? breakEven(
            body.fixed_costs_egp,
            allPriced && complete && revenue ? revenue / meals : null,
            complete ? total / meals : null,
          )
        : null,
      shopping: null,
      notes,
      currency: 'EGP',
    }
    return HttpResponse.json(out)
  }),

  http.post(api('/business/break-even'), async ({ request }) => {
    await delay()
    if (!bearerUser(request)) return apiError(401, 'unauthorized', 'login required')
    const b = (await request.json()) as BreakEvenIn
    if (b.fixed_costs_egp < 0)
      return apiError(422, 'invalid_request', 'the request is not valid', [
        { field: 'fixed_costs_egp', message: 'Input should be greater than or equal to 0' },
      ])
    return HttpResponse.json(
      breakEven(b.fixed_costs_egp, b.selling_price_per_meal, b.cost_per_meal_egp),
    )
  }),
]
