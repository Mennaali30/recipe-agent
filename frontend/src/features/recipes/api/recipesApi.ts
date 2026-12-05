import { apiRequest } from '@/lib/api'
import type {
  RecipeByNameOut,
  RecipeByNameParams,
  RecipeDetail,
  RecipeId,
  RecipeSearchOut,
  RecipeSearchParams,
} from '@/types/api'

/** True for curated Egyptian recipes, the only ones GET /recipes/{id} can open. */
export function isEgyptianId(id: RecipeId): id is string {
  return typeof id === 'string' && id.startsWith('egy:')
}

/**
 * Recipe endpoints (backend: api/features.py). The user's saved allergies are ALWAYS applied
 * by the server; `exclude` only adds more for this search.
 */
export const recipesApi = {
  search: (params: RecipeSearchParams, signal?: AbortSignal) =>
    apiRequest<RecipeSearchOut>('/recipes/search', {
      query: { lang: 'ar', ...params },
      signal,
    }),
  byName: (params: RecipeByNameParams, signal?: AbortSignal) =>
    apiRequest<RecipeByNameOut>('/recipes/by-name', { query: { lang: 'ar', ...params }, signal }),
  detail: (id: string, signal?: AbortSignal) =>
    apiRequest<RecipeDetail>(`/recipes/${encodeURIComponent(id)}`, {
      query: { lang: 'ar' },
      signal,
    }),
}
