import { keepPreviousData, useQuery } from '@tanstack/react-query'
import type { RecipeByNameParams, RecipeSearchParams } from '@/types/api'
import { recipesApi } from './recipesApi'

export const recipeKeys = {
  all: ['recipes'] as const,
  search: (p: RecipeSearchParams) => [...recipeKeys.all, 'search', p] as const,
  byName: (p: RecipeByNameParams) => [...recipeKeys.all, 'by-name', p] as const,
  detail: (id: string) => [...recipeKeys.all, 'detail', id] as const,
}

/** Search by ingredients. Runs only when there is at least one ingredient. */
export function useRecipeSearch(params: RecipeSearchParams | null) {
  return useQuery({
    queryKey: recipeKeys.search(params ?? { ingredients: [] }),
    queryFn: ({ signal }) => recipesApi.search(params as RecipeSearchParams, signal),
    enabled: Boolean(params?.ingredients.length),
    // keep the last results on screen while a refined search loads
    placeholderData: keepPreviousData,
    staleTime: 5 * 60_000,
  })
}

/** Find a dish by name (كشري، ملوخية…). Runs only when the name is not empty. */
export function useRecipesByName(params: RecipeByNameParams | null) {
  return useQuery({
    queryKey: recipeKeys.byName(params ?? { q: '' }),
    queryFn: ({ signal }) => recipesApi.byName(params as RecipeByNameParams, signal),
    enabled: Boolean(params?.q.trim()),
    placeholderData: keepPreviousData,
    staleTime: 5 * 60_000,
  })
}

/** One Egyptian recipe with amounts, prices and steps. */
export function useRecipeDetail(id: string | undefined) {
  return useQuery({
    queryKey: recipeKeys.detail(id ?? ''),
    queryFn: ({ signal }) => recipesApi.detail(id ?? '', signal),
    enabled: Boolean(id),
    staleTime: 10 * 60_000,
  })
}
