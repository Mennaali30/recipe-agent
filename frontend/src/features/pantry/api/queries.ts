import { useQuery } from '@tanstack/react-query'
import { pantryApi } from './pantryApi'

export const pantryKeys = {
  all: ['pantry'] as const,
  list: () => [...pantryKeys.all, 'list'] as const,
  expiring: (withinDays: number) => [...pantryKeys.all, 'expiring', withinDays] as const,
  lowStock: () => [...pantryKeys.all, 'low-stock'] as const,
}

/** Everything in the pantry (in stock), sorted by name. */
export function usePantryList() {
  return useQuery({
    queryKey: pantryKeys.list(),
    queryFn: ({ signal }) => pantryApi.list(signal),
  })
}

/** Items that expired, and items that expire within `withinDays` days. */
export function usePantryExpiring(withinDays = 3) {
  return useQuery({
    queryKey: pantryKeys.expiring(withinDays),
    queryFn: ({ signal }) => pantryApi.expiring(withinDays, signal),
  })
}

/** Items at or below their low-stock threshold. */
export function usePantryLowStock() {
  return useQuery({
    queryKey: pantryKeys.lowStock(),
    queryFn: ({ signal }) => pantryApi.lowStock(signal),
  })
}
