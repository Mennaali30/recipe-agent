import { useMutation, useQueryClient } from '@tanstack/react-query'
import type { PantryEntry, PantryItem } from '@/types/api'
import { pantryApi } from '../api/pantryApi'
import { pantryKeys } from '../api/queries'

/** Put the rows the server returned into the cached list (add new ones, update the rest). */
function mergeRows(list: PantryItem[] | undefined, rows: PantryItem[]): PantryItem[] {
  const byId = new Map((list ?? []).map((i) => [i.id, i]))
  for (const row of rows) byId.set(row.id, row)
  return [...byId.values()]
    .filter((i) => i.quantity > 0) // GET /pantry hides empty items too
    .sort((a, b) => a.name.localeCompare(b.name, 'ar'))
}

/**
 * Add / use / set / throw away. The UI's own buttons are the user's explicit action, so these
 * run directly (no "confirm first" step, that is only for the chat).
 * - discard is optimistic: the item leaves the fridge at once and comes back if the call fails
 * - the others update the list from the server's answer (it converts units and merges items)
 * Every change refreshes the expiring / low-stock queries (home page alerts).
 */
export function usePantryMutations() {
  const queryClient = useQueryClient()
  const listKey = pantryKeys.list()

  const applyRows = (rows: PantryItem[]) =>
    queryClient.setQueryData<PantryItem[]>(listKey, (old) => mergeRows(old, rows))
  const refreshAlerts = () => queryClient.invalidateQueries({ queryKey: pantryKeys.all })

  const add = useMutation({
    mutationFn: (entry: PantryEntry) => pantryApi.add({ items: [entry] }),
    onSuccess: applyRows,
    onSettled: refreshAlerts,
  })

  const use = useMutation({
    mutationFn: (entry: PantryEntry) => pantryApi.use({ items: [entry] }),
    onSuccess: applyRows,
    onSettled: refreshAlerts,
  })

  const set = useMutation({
    mutationFn: (entry: PantryEntry) => pantryApi.set({ items: [entry] }),
    onSuccess: applyRows,
    onSettled: refreshAlerts,
  })

  const discard = useMutation({
    mutationFn: (item: PantryItem) =>
      pantryApi.discard({ items: [{ name: item.name, unit: item.unit }] }),
    onMutate: async (item) => {
      await queryClient.cancelQueries({ queryKey: listKey })
      const previous = queryClient.getQueryData<PantryItem[]>(listKey)
      queryClient.setQueryData<PantryItem[]>(listKey, (old) =>
        (old ?? []).filter((i) => i.id !== item.id),
      )
      return { previous }
    },
    onError: (_error, _item, context) => {
      if (context?.previous) queryClient.setQueryData(listKey, context.previous)
    },
    onSettled: refreshAlerts,
  })

  return { add, use, set, discard }
}
