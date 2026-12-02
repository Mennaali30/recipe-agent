import type { PlannedMeal } from '@/types/api'
import { DAY_NAMES } from '../labels'
import { MealCard } from './MealCard'

type PlanGridProps = {
  meals: PlannedMeal[]
  /** plans made "by days"; a plain number of meals has no real days */
  byDays: boolean
  replacing: number[]
  busy: boolean
  onReplace: (index: number) => void
}

/** The plan as day columns (Saturday first), or a simple numbered grid for "N meals". */
export function PlanGrid({ meals, byDays, replacing, busy, onReplace }: PlanGridProps) {
  const card = (meal: PlannedMeal, index: number) => (
    <MealCard
      key={`${index}-${meal.recipe_id}`}
      meal={meal}
      replacing={replacing.includes(index)}
      disabled={busy}
      onReplace={() => onReplace(index)}
    />
  )

  if (!byDays) {
    return (
      <ol className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
        {meals.map((meal, i) => (
          <li key={`${i}-${meal.recipe_id}`} className="flex flex-col gap-1.5">
            <span className="text-xs font-semibold text-muted">الوجبة {i + 1}</span>
            {card(meal, i)}
          </li>
        ))}
      </ol>
    )
  }

  const days = [...new Set(meals.map((m) => m.day))].sort((a, b) => a - b)
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
      {days.map((day) => (
        <section
          key={day}
          aria-label={`اليوم ${day}`}
          className="flex flex-col gap-2 rounded-2xl bg-surface-2/60 p-2.5"
        >
          <h3 className="px-1 text-sm font-semibold">
            {DAY_NAMES[(day - 1) % 7]}
            <span className="ms-1.5 text-xs font-medium text-muted">يوم {day}</span>
          </h3>
          {meals.map((meal, i) => (meal.day === day ? card(meal, i) : null))}
        </section>
      ))}
    </div>
  )
}
