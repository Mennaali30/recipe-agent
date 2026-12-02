import { ChefHat, Refrigerator, UtensilsCrossed } from 'lucide-react'
import { Card, Tabs, type TabOption } from '@/components/ui'
import { useRecipeSearch, useRecipesByName } from '../api/queries'
import { IngredientsResults } from '../components/IngredientsResults'
import { IngredientsSearchForm } from '../components/IngredientsSearchForm'
import { NameResults } from '../components/NameResults'
import { NameSearchForm } from '../components/NameSearchForm'
import { useRecipeSearchState, type SearchMode } from '../hooks/useRecipeSearchState'

const MODES: readonly TabOption<SearchMode>[] = [
  { value: 'ingredients', label: 'باللي عندي', icon: Refrigerator },
  { value: 'name', label: 'باسم الأكلة', icon: UtensilsCrossed },
]

/** Recipe search: by the ingredients you have, or by dish name. State lives in the URL. */
export function RecipesPage() {
  const state = useRecipeSearchState()
  // same query objects as the results use, so the button shows the loading state
  const ingredientsSearch = useRecipeSearch(state.searchParams)
  const nameSearch = useRecipesByName(state.byNameParams)

  return (
    <div className="flex flex-col gap-5">
      <title>الوصفات · مطبخك</title>
      <Card>
        <Card.Body className="gap-5 p-5 sm:p-7">
          <header className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="grid size-12 place-items-center rounded-2xl bg-primary text-on-primary shadow-soft">
                <ChefHat className="size-6" aria-hidden />
              </span>
              <div>
                <h1 className="text-2xl font-bold">الوصفات</h1>
                <p className="text-sm text-muted">وصفات مصرية بالتكلفة بالجنيه، ووصفات عالمية</p>
              </div>
            </div>
            <Tabs label="طريقة البحث" value={state.mode} options={MODES} onChange={state.setMode} />
          </header>

          {state.mode === 'ingredients' ? (
            <IngredientsSearchForm
              // re-create the form when the URL query changes (Back / Forward)
              key={JSON.stringify(state.ingredientsQuery)}
              initial={state.ingredientsQuery}
              onSearch={state.searchIngredients}
              isSearching={ingredientsSearch.isFetching}
            />
          ) : (
            <NameSearchForm
              key={state.nameQuery}
              initial={state.nameQuery}
              onSearch={state.searchName}
              isSearching={nameSearch.isFetching}
            />
          )}
        </Card.Body>
      </Card>

      {state.mode === 'ingredients' ? (
        <IngredientsResults params={state.searchParams} />
      ) : (
        <NameResults params={state.byNameParams} />
      )}
    </div>
  )
}
