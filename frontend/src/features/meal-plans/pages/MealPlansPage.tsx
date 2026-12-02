import { CalendarDays, PiggyBank, RefreshCcw } from 'lucide-react'
import { Button, Card, PizzaLoader } from '@/components/ui'
import { useSession } from '@/features/auth'
import { errorMessage, isApiError } from '@/lib/api'
import { PlanForm } from '../components/PlanForm'
import { PlanGrid } from '../components/PlanGrid'
import { PlanSummary } from '../components/PlanSummary'
import { ShoppingList } from '../components/ShoppingList'
import { useMealPlan } from '../hooks/useMealPlan'
import { useMealPlanStore } from '../mealPlanStore'

/** Plan meals for days or a number of meals within a budget, with one shopping list. */
export function MealPlansPage() {
  const { user } = useSession()
  const plan = useMealPlan()
  const toggleBought = useMealPlanStore((s) => s.toggleBought)
  const saved = plan.saved
  // 409 = no recipe at all fits the allergies and limits
  const error =
    plan.error && isApiError(plan.error) && plan.error.status === 409
      ? 'مفيش وصفات تناسب الحساسيات والشروط دي. جرّب تشيل حاجة من «مش عايز» أو تزوّد الوقت.'
      : plan.error
        ? errorMessage(plan.error)
        : null

  return (
    <div className="flex flex-col gap-5">
      <title>خطة الوجبات · مطبخك</title>
      <Card>
        <Card.Body className="gap-5 p-5 sm:p-7">
          <header className="flex items-center gap-3">
            <span className="grid size-12 place-items-center rounded-2xl bg-primary text-on-primary shadow-soft">
              <CalendarDays className="size-6" aria-hidden />
            </span>
            <div>
              <h1 className="text-2xl font-bold">خطة الوجبات</h1>
              <p className="text-sm text-muted">
                وصفات مصرية على قد ميزانيتك، وقايمة مشتريات واحدة للخطة كلها
              </p>
            </div>
          </header>
          <PlanForm
            key={saved?.savedAt ?? 'new'}
            initial={saved?.request}
            onSubmit={plan.generate}
            busy={plan.isBusy}
          />
          {error && (
            <p
              role="alert"
              className="rounded-2xl border border-bad/35 bg-bad/10 p-3 text-[13.5px]"
            >
              {error}
            </p>
          )}
        </Card.Body>
      </Card>

      {!saved && plan.isBusy && (
        <div className="grid min-h-[30vh] place-items-center">
          <PizzaLoader size={120} withPlate label="بنجهزلك الخطة" />
        </div>
      )}

      {saved && (
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
          <div className="flex min-w-0 flex-col gap-5">
            <Card>
              <Card.Header>
                <Card.Title>
                  <CalendarDays aria-hidden />
                  الخطة · <span className="tabular">{saved.plan.meals.length}</span> وجبات
                </Card.Title>
                <div className="flex flex-wrap gap-2">
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={plan.cheaper}
                    disabled={plan.isBusy}
                  >
                    <PiggyBank aria-hidden />
                    خطة أرخص
                  </Button>
                  <Button size="sm" variant="ghost" onClick={plan.another} disabled={plan.isBusy}>
                    <RefreshCcw aria-hidden />
                    خطة تانية
                  </Button>
                </div>
              </Card.Header>
              <Card.Body>
                <PlanGrid
                  meals={saved.plan.meals}
                  byDays={Boolean(saved.request.days)}
                  replacing={plan.replacing}
                  busy={plan.isBusy}
                  onReplace={plan.replaceMeal}
                />
                <p className="text-xs text-muted">
                  كل وجبة لفرد واحد. الكميات في الوصفات، فاتأكد إن اللي عندك يكفي.
                </p>
              </Card.Body>
            </Card>
            <PlanSummary plan={saved.plan} />
          </div>
          <ShoppingList
            list={saved.plan.shopping}
            bought={saved.bought}
            onToggle={(key) => user && toggleBought(user.user_id, key)}
          />
        </div>
      )}
    </div>
  )
}
