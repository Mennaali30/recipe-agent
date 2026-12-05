import { apiRequest } from '@/lib/api'
import type { PantryExpiringOut, PantryItem, PantryItemsIn } from '@/types/api'

/** Pantry endpoints (backend: api/features.py). The user is always the token's user. */
export const pantryApi = {
  list: (signal?: AbortSignal) => apiRequest<PantryItem[]>('/pantry', { signal }),
  expiring: (withinDays = 3, signal?: AbortSignal) =>
    apiRequest<PantryExpiringOut>('/pantry/expiring', {
      query: { within_days: withinDays },
      signal,
    }),
  lowStock: (signal?: AbortSignal) => apiRequest<PantryItem[]>('/pantry/low-stock', { signal }),
  add: (body: PantryItemsIn) => apiRequest<PantryItem[]>('/pantry/items', { method: 'POST', body }),
  use: (body: PantryItemsIn) => apiRequest<PantryItem[]>('/pantry/use', { method: 'POST', body }),
  set: (body: PantryItemsIn) => apiRequest<PantryItem[]>('/pantry/items', { method: 'PUT', body }),
  discard: (body: PantryItemsIn) =>
    apiRequest<PantryItem[]>('/pantry/discard', { method: 'POST', body }),
}
