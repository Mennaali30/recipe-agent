import { Link } from 'react-router'
import { Clock3, RefreshCw, Repeat } from 'lucide-react'
import { PizzaLoader, Pill } from '@/components/ui'
import { cn } from '@/lib/cn'
import { formatEgp } from '@/lib/format'
import type { PlannedMeal } from '@/types/api'
import { MEAL_TYPE_LABEL } from '../labels'

type MealCardProps = {
  meal: PlannedMeal
  replacing: boolean
  disabled: boolean
  onReplace: () => void
}

/** One planned meal: type, dish (links to the recipe page), time, cost, and "change it". */
export function MealCard({ meal, replacing, disabled, onReplace }: MealCardProps) {
  return (
    <article
      className={cn(
        'relative flex flex-col gap-2 rounded-2xl border border-line/70 bg-surface/85 p-3 transition',
        replacing && 'opacity-60',
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold text-muted">{MEAL_TYPE_LABEL[meal.meal_type]}</span>
        <div className="flex gap-1">
          {meal.repeat && (
            <Pill tone="subtle">
              <Repeat aria-hidden />
              متكررة
            </Pill>
          )}
          {!meal.price_complete && <Pill tone="warn">سعر ناقص</Pill>}
        </div>
      </div>
      <Link
        to={`/recipes/${encodeURIComponent(meal.recipe_id)}`}
        className="font-display text-[15px] leading-snug font-semibold hover:text-primary-ink hover:underline"
      >
        {meal.name}
      </Link>
      <div className="mt-auto flex flex-wrap items-center justify-between gap-2 text-xs">
        {meal.total_minutes != null && (
          <span className="flex items-center gap-1 text-muted">
            <Clock3 className="size-3.5" aria-hidden />
            <span className="tabular">{meal.total_minutes}</span> د
          </span>
        )}
        <span className="font-semibold tabular">
          {formatEgp(meal.cost_low_egp, meal.cost_high_egp)}
        </span>
      </div>
      <button
        type="button"
        onClick={onReplace}
        disabled={disabled}
        aria-label={`غيّر ${meal.name}`}
        className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-dashed border-line py-1.5 text-xs font-semibold text-muted transition hover:border-primary hover:text-primary-ink disabled:cursor-not-allowed disabled:opacity-50"
      >
        {replacing ? <PizzaLoader size={18} /> : <RefreshCw className="size-3.5" aria-hidden />}
        غيّرها
      </button>
    </article>
  )
}
