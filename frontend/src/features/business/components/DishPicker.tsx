import { useDeferredValue, useId, useState } from 'react'
import { Plus, Search } from 'lucide-react'
import { PizzaLoader } from '@/components/ui'
import { isEgyptianId, useRecipesByName } from '@/features/recipes'

/**
 * Find an Egyptian recipe by name and add it to the menu. Choosing by id avoids the backend's
 * "name matches several recipes" error. Typing stays smooth: the search uses a deferred value.
 */
export function DishPicker({
  takenIds,
  onPick,
}: {
  takenIds: string[]
  onPick: (dish: { recipe_id: string; name: string }) => void
}) {
  const id = useId()
  const [query, setQuery] = useState('')
  const deferred = useDeferredValue(query.trim())
  const search = useRecipesByName(deferred.length >= 2 ? { q: deferred, limit: 6 } : null)
  // never show the previous query's results while the new ones load (they could be clicked by mistake)
  const fresh = !search.isPlaceholderData && !(search.isFetching && deferred !== query.trim())
  const results = fresh ? (search.data?.recipes ?? []).filter((r) => isEgyptianId(r.recipe_id)) : []
  const loading = search.isFetching || !fresh

  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-[13px] font-semibold">
        ضيف طبق للمنيو
      </label>
      <div className="relative">
        <Search
          className="pointer-events-none absolute inset-y-0 start-3 my-auto size-4 text-muted"
          aria-hidden
        />
        <input
          id={id}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="اكتب اسم الأكلة، مثلاً: كشري، ملوخية"
          className="h-11 w-full rounded-field border-[1.5px] border-line bg-surface ps-9 pe-3 text-fg outline-none focus:border-primary focus:ring-4 focus:ring-primary/18"
        />
      </div>
      {deferred.length >= 2 && (
        <ul
          aria-label="نتايج البحث"
          className="flex flex-col gap-1 rounded-2xl border border-line/70 bg-surface/80 p-1.5"
        >
          {loading && !results.length && (
            <li className="flex justify-center py-3">
              <PizzaLoader size={28} label="بندوّر" />
            </li>
          )}
          {!loading && !results.length && (
            <li className="px-3 py-2 text-sm text-muted">ملقيناش وصفة مصرية بالاسم ده.</li>
          )}
          {results.map((r) => {
            const taken = takenIds.includes(String(r.recipe_id))
            return (
              <li key={String(r.recipe_id)}>
                <button
                  type="button"
                  disabled={taken}
                  onClick={() => {
                    onPick({ recipe_id: String(r.recipe_id), name: r.name })
                    setQuery('')
                  }}
                  className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-start text-sm transition hover:bg-surface-2/80 disabled:cursor-default disabled:opacity-50"
                >
                  <Plus className="size-4 shrink-0 text-primary-ink" aria-hidden />
                  <span className="min-w-0 flex-1 truncate">{r.name}</span>
                  {r.cost_text && (
                    <span className="hidden text-xs text-muted sm:inline">{r.servings} أفراد</span>
                  )}
                  {taken && <span className="text-xs text-muted">في المنيو</span>}
                </button>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
