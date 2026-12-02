import { useSearchParams } from 'react-router'
import type { RecipeByNameParams, RecipeSearchParams } from '@/types/api'

export type SearchMode = 'ingredients' | 'name'

export interface IngredientsQuery {
  ingredients: string[]
  maxMinutes: number | null
  exclude: string[]
}

const list = (value: string | null) =>
  (value ?? '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)

/**
 * The search lives in the URL (?mode=&i=&t=&x=&q=), so Back/Forward and shared links
 * show the same results. Returns what to search and setters that write the URL.
 */
export function useRecipeSearchState() {
  const [params, setParams] = useSearchParams()
  const mode: SearchMode = params.get('mode') === 'name' ? 'name' : 'ingredients'
  const minutes = Number(params.get('t'))

  const ingredientsQuery: IngredientsQuery = {
    ingredients: list(params.get('i')),
    maxMinutes: Number.isFinite(minutes) && minutes > 0 ? minutes : null,
    exclude: list(params.get('x')),
  }
  const nameQuery = (params.get('q') ?? '').trim()

  const searchParams: RecipeSearchParams | null =
    mode === 'ingredients' && ingredientsQuery.ingredients.length
      ? {
          ingredients: ingredientsQuery.ingredients,
          ...(ingredientsQuery.maxMinutes ? { max_minutes: ingredientsQuery.maxMinutes } : {}),
          ...(ingredientsQuery.exclude.length ? { exclude: ingredientsQuery.exclude } : {}),
          limit: 12,
        }
      : null
  const byNameParams: RecipeByNameParams | null =
    mode === 'name' && nameQuery ? { q: nameQuery, limit: 6 } : null

  function setMode(next: SearchMode) {
    const p = new URLSearchParams(params)
    p.set('mode', next)
    setParams(p, { replace: true })
  }

  function searchIngredients(q: IngredientsQuery) {
    const p = new URLSearchParams({ mode: 'ingredients', i: q.ingredients.join(',') })
    if (q.maxMinutes) p.set('t', String(q.maxMinutes))
    if (q.exclude.length) p.set('x', q.exclude.join(','))
    setParams(p)
  }

  function searchName(q: string) {
    setParams(new URLSearchParams({ mode: 'name', q: q.trim() }))
  }

  return {
    mode,
    ingredientsQuery,
    nameQuery,
    searchParams,
    byNameParams,
    setMode,
    searchIngredients,
    searchName,
  }
}
