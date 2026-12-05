import { delay, http, HttpResponse } from 'msw'
import type { RecipeByNameOut, RecipeDetail, RecipeSearchOut, RecipeSummary } from '@/types/api'
import { MOCK_RECIPES, type MockRecipe } from '../data/recipes'
import { api, apiError, bearerUser } from '../utils'
import { allergiesOf } from './profile'

/** Arabic-aware normalising, like egypt_store.norm (hamza forms, taa marbuta, "ال"). */
export function norm(text: string): string {
  let t = text.trim().toLowerCase().replace(/[ً-ٰٟـ]/g, '')
  for (const [a, b] of [
    ['أ', 'ا'],
    ['إ', 'ا'],
    ['آ', 'ا'],
    ['ى', 'ي'],
    ['ة', 'ه'],
  ] as const)
    t = t.replaceAll(a, b)
  return t
    .split(/\s+/)
    .map((w) => (w.startsWith('ال') && w.length > 4 ? w.slice(2) : w))
    .join(' ')
}

const matches = (user: string, key: string) => {
  const u = norm(user)
  const k = norm(key)
  return u.length >= 2 && (k.includes(u) || u.includes(k))
}

/** Words people use for each allergen family (the backend maps them the same way). */
const FAMILY_WORDS: Record<string, string[]> = {
  milk: ['milk', 'dairy', 'لبن', 'ألبان', 'حليب'],
  egg: ['egg', 'eggs', 'بيض'],
  peanut: ['peanut', 'peanuts', 'فول سوداني'],
  nut: ['nut', 'nuts', 'مكسرات'],
  wheat: ['wheat', 'gluten', 'قمح', 'جلوتين'],
  fish: ['fish', 'سمك'],
  shellfish: ['shellfish', 'جمبري'],
  sesame: ['sesame', 'سمسم'],
  soy: ['soy', 'صويا'],
}

export function isExcluded(recipe: MockRecipe, exclude: string[]): boolean {
  return exclude.some((word) => {
    const w = norm(word)
    const family = Object.entries(FAMILY_WORDS).find(([, words]) =>
      words.some((x) => norm(x) === w),
    )?.[0]
    if (family && recipe.families.includes(family)) return true
    return recipe.ingredients.some((i) => i.keys.some((k) => matches(word, k)))
  })
}

function costText(r: MockRecipe): string | undefined {
  if (!r.cost) return undefined
  const label =
    { market: 'سعر السوق', approx: 'سعر تقريبي', rough: 'سعر تقديري جداً' }[
      r.cost.label as string
    ] ?? 'سعر تقريبي'
  const priced = r.ingredients.filter((i) => !i.pantry)
  const pct = Math.round(((priced.length - r.cost.unpriced.length) / priced.length) * 100)
  const amount = `${r.cost.low}–${r.cost.high} جنيه`
  return r.cost.unpriced.length
    ? `التكلفة التقريبية: ${amount} (جزئية، التكلفة الحقيقية أعلى: ${label}، تغطي ${pct}% من المكونات، من غير: ${r.cost.unpriced.join('، ')})`
    : `التكلفة التقريبية: ${amount} (${label}، تغطي ${pct}% من المكونات)`
}

function summary(r: MockRecipe, userIngredients: string[]): RecipeSummary {
  const counted = r.ingredients.filter((i) => !i.pantry)
  const have = counted.filter((i) => userIngredients.some((u) => i.keys.some((k) => matches(u, k))))
  const missing = counted.filter((i) => !have.includes(i))
  const used = userIngredients.filter((u) =>
    r.ingredients.some((i) => i.keys.some((k) => matches(u, k))),
  ).length
  const egyptian = typeof r.recipe_id === 'string'
  return {
    recipe_id: r.recipe_id,
    name: r.name,
    name_en: r.name_en,
    category: r.category,
    total_minutes: r.total_minutes,
    servings: r.servings,
    nutrition: r.nutrition,
    used,
    have: have.map((i) => i.name),
    missing: missing.map((i) => i.name),
    coverage: counted.length ? Math.round((have.length / counted.length) * 100) / 100 : 0,
    distance: egyptian ? null : 0.3,
    ...(egyptian
      ? {
          egyptian: true,
          bucket: r.category,
          cost_total_egp: r.cost ? (r.cost.low + r.cost.high) / 2 : null,
          price_source: 'wfp',
          cost_text: costText(r),
        }
      : {}),
  }
}

const list = (v: string | null) =>
  (v ?? '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
const FILLER = [
  'عايز',
  'عايزه',
  'عاوز',
  'اعمل',
  'وصفه',
  'وصفة',
  'طريقه',
  'طريقة',
  'ازاي',
  'نفسي',
  'i',
  'want',
  'recipe',
  'make',
]

export const recipeHandlers = [
  http.get(api('/recipes/search'), async ({ request }) => {
    await delay(700)
    const uid = bearerUser(request)
    if (!uid) return apiError(401, 'unauthorized', 'login required')
    const url = new URL(request.url)
    const ingredients = list(url.searchParams.get('ingredients'))
    if (!ingredients.length)
      return apiError(422, 'invalid_request', 'the request is not valid', [
        { field: 'ingredients', message: 'Field required' },
      ])
    const maxMinutes = Number(url.searchParams.get('max_minutes')) || null
    const limit = Number(url.searchParams.get('limit')) || 5
    const exclude = [...new Set([...allergiesOf(uid), ...list(url.searchParams.get('exclude'))])]

    const pool = MOCK_RECIPES.filter(
      (r) => !isExcluded(r, exclude) && (!maxMinutes || r.total_minutes <= maxMinutes),
    ).map((r) => summary(r, ingredients))
    const minUsed = Math.min(2, ingredients.length)
    let strong = pool.filter((r) => r.used >= minUsed)
    if (!strong.length) strong = pool.filter((r) => r.used >= 1) // small set: relax once
    strong.sort(
      (a, b) =>
        b.used - a.used ||
        a.missing.length - b.missing.length ||
        b.coverage - a.coverage ||
        (a.total_minutes ?? 0) - (b.total_minutes ?? 0),
    )
    return HttpResponse.json<RecipeSearchOut>({
      recipes: strong.slice(0, limit),
      applied_exclusions: exclude,
      international_available: true,
    })
  }),

  http.get(api('/recipes/by-name'), async ({ request }) => {
    await delay(600)
    const uid = bearerUser(request)
    if (!uid) return apiError(401, 'unauthorized', 'login required')
    const url = new URL(request.url)
    const tokens = norm(url.searchParams.get('q') ?? '')
      .split(' ')
      .filter((t) => t && !FILLER.includes(t))
    const exclude = allergiesOf(uid)
    const named = (r: MockRecipe) =>
      tokens.length > 0 &&
      tokens.some((t) => norm(r.name).includes(t) || norm(r.name_en).includes(t))

    const egyptianHits = MOCK_RECIPES.filter((r) => typeof r.recipe_id === 'string' && named(r))
    const found = egyptianHits.filter((r) => !isExcluded(r, exclude)).map((r) => summary(r, []))
    const blocked = egyptianHits.filter((r) => isExcluded(r, exclude)).map((r) => r.name)
    const out: RecipeByNameOut = {
      recipes: found,
      blocked_by_allergy: blocked,
      egyptian: found.length > 0,
      applied_exclusions: exclude,
    }
    if (!found.length && !blocked.length) {
      out.recipes = MOCK_RECIPES.filter(
        (r) => typeof r.recipe_id === 'number' && named(r) && !isExcluded(r, exclude),
      ).map((r) => summary(r, []))
      out.note = tokens.length ? 'no_egyptian_recipe' : 'no_dish_name'
    }
    return HttpResponse.json(out)
  }),

  http.get(api('/recipes/:recipeId'), async ({ request, params }) => {
    await delay(500)
    const uid = bearerUser(request)
    if (!uid) return apiError(401, 'unauthorized', 'login required')
    const id = String(params.recipeId)
    if (!id.startsWith('egy:'))
      return apiError(404, 'not_found', 'only Egyptian recipe ids (egy:...) can be opened here')
    const r = MOCK_RECIPES.find((x) => x.recipe_id === id)
    if (!r) return apiError(404, 'not_found', `unknown recipe ${id}`)
    if (isExcluded(r, allergiesOf(uid)))
      return apiError(
        409,
        'conflict',
        'this recipe contains something in your saved allergies, so it is not shown',
      )
    const counted = r.ingredients.filter((i) => !i.pantry)
    const out: RecipeDetail = {
      recipe_id: id,
      name: r.name,
      name_en: r.name_en,
      category: r.category,
      servings: r.servings,
      total_minutes: r.total_minutes,
      nutrition: r.nutrition,
      ingredients: r.ingredients.map((i) => ({
        name: i.name,
        amount: i.amount || null,
        cost_egp: i.cost,
      })),
      steps: r.steps,
      cost_text: costText(r) ?? 'التكلفة غير متاحة',
      cost: {
        low_egp: r.cost?.low ?? null,
        high_egp: r.cost?.high ?? null,
        price_label: r.cost?.label ?? null,
        total_egp: r.cost ? (r.cost.low + r.cost.high) / 2 : null,
        per_serving_egp: r.cost ? (r.cost.low + r.cost.high) / 2 / r.servings : null,
        coverage: r.cost ? (counted.length - r.cost.unpriced.length) / counted.length : null,
        unpriced: r.cost?.unpriced ?? [],
        approximate: true,
        currency: 'EGP',
      },
    }
    return HttpResponse.json(out)
  }),
]
