import { useState } from 'react'
import { Calculator, Info, Store } from 'lucide-react'
import { Button, Card, PizzaLoader } from '@/components/ui'
import { ShoppingList } from '@/features/meal-plans'
import { errorMessage, isApiError } from '@/lib/api'
import { BreakEvenCard } from '../components/BreakEvenCard'
import { CostsEditor } from '../components/CostsEditor'
import { DishPicker } from '../components/DishPicker'
import { KpiTiles } from '../components/KpiTiles'
import { MenuEditor } from '../components/MenuEditor'
import { MenuTable } from '../components/MenuTable'
import { RevenueCostChart } from '../components/RevenueCostChart'
import { useBusinessPlan } from '../hooks/useBusinessPlan'
import { translateNote } from '../notes'

/** Business Mode: price a menu cooked in one run, see margins, suggested prices and break-even. */
export function BusinessPage() {
  const { draft, update, calculate, isCalculating, error } = useBusinessPlan()
  const [bought, setBought] = useState<string[]>([])
  const result = draft.result
  const canCalculate = draft.dishes.length > 0 && draft.dishes.every((d) => d.meals > 0)
  const errorText =
    error && isApiError(error) && error.status === 409
      ? 'فيه طبق اسمه بيطابق أكتر من وصفة. شيله واختاره تاني من البحث.'
      : error
        ? errorMessage(error)
        : null

  return (
    <div className="flex flex-col gap-5">
      <title>وضع البيزنس · مطبخك</title>
      <Card>
        <Card.Body className="gap-5 p-5 sm:p-7">
          <header className="flex items-center gap-3">
            <span className="grid size-12 place-items-center rounded-2xl bg-primary text-on-primary shadow-soft">
              <Store className="size-6" aria-hidden />
            </span>
            <div>
              <h1 className="text-2xl font-bold">وضع البيزنس</h1>
              <p className="text-sm text-muted">
                سعّر المنيو، واعرف هامش ربحك والسعر المقترح ونقطة التعادل
              </p>
            </div>
          </header>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <section aria-labelledby="menu-title" className="flex flex-col gap-3">
              <h2 id="menu-title" className="text-lg font-semibold">
                المنيو
              </h2>
              <DishPicker
                takenIds={draft.dishes.map((d) => d.recipe_id)}
                onPick={(dish) =>
                  update({ dishes: [...draft.dishes, { ...dish, meals: 20, price: null }] })
                }
              />
              <MenuEditor dishes={draft.dishes} onChange={(dishes) => update({ dishes })} />
            </section>
            <section aria-labelledby="costs-title" className="flex flex-col gap-3">
              <h2 id="costs-title" className="text-lg font-semibold">
                المصاريف والهدف
              </h2>
              <CostsEditor draft={draft} onChange={update} />
            </section>
          </div>

          {errorText && (
            <p
              role="alert"
              className="rounded-2xl border border-bad/35 bg-bad/10 p-3 text-[13.5px]"
            >
              {errorText}
            </p>
          )}
          <Button size="lg" onClick={calculate} disabled={!canCalculate} loading={isCalculating}>
            <Calculator aria-hidden />
            احسب المنيو
          </Button>
          <p className="text-xs text-muted">
            حساسياتك المحفوظة مش بتتطبق هنا، لأن المنيو أكل بتبيعه للزباين. الأسعار تقريبية من
            السوق.
          </p>
        </Card.Body>
      </Card>

      {!result && isCalculating && (
        <div className="grid min-h-[30vh] place-items-center">
          <PizzaLoader size={120} withPlate label="بنحسب المنيو" />
        </div>
      )}

      {result && (
        <div className="flex flex-col gap-5">
          <KpiTiles plan={result} />
          <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
            <div className="flex min-w-0 flex-col gap-5">
              <RevenueCostChart menu={result.menu} />
              <MenuTable menu={result.menu} target={result.target_margin_pct} />
              {result.notes.length > 0 && (
                <Card>
                  <Card.Body>
                    <ul className="flex flex-col gap-2 text-[13px] text-muted">
                      {result.notes.map((n) => (
                        <li key={n} className="flex gap-2">
                          <Info className="mt-0.5 size-4 shrink-0" aria-hidden />
                          {translateNote(n)}
                        </li>
                      ))}
                    </ul>
                  </Card.Body>
                </Card>
              )}
            </div>
            <div className="flex flex-col gap-5">
              <BreakEvenCard
                key={result.cost_per_meal_egp ?? 'x'}
                planBreakEven={result.break_even}
                fixedCosts={draft.fixedCosts}
                costPerMeal={result.cost_per_meal_egp}
              />
              {result.shopping && (
                <ShoppingList
                  list={result.shopping}
                  bought={bought}
                  onToggle={(key) =>
                    setBought((b) => (b.includes(key) ? b.filter((k) => k !== key) : [...b, key]))
                  }
                />
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
