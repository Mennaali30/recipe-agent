import { useState } from 'react'
import { CalendarDays, ListOrdered, Sparkles } from 'lucide-react'
import { Button, Input, Select, TagInput, Tabs, type TabOption } from '@/components/ui'
import type { MealPlanIn } from '@/types/api'

type Mode = 'days' | 'meals'
const MODES: readonly TabOption<Mode>[] = [
  { value: 'days', label: 'بالأيام', icon: CalendarDays },
  { value: 'meals', label: 'عدد وجبات', icon: ListOrdered },
]
const DAYS = Array.from({ length: 7 }, (_, i) => ({
  value: String(i + 1),
  label: i === 0 ? 'يوم واحد' : `${i + 1} أيام`,
}))
const PER_DAY = [
  { value: '1', label: 'غدا بس' },
  { value: '2', label: 'فطار وعشا' },
  { value: '3', label: 'فطار وغدا وعشا' },
] as const
const MEALS = Array.from({ length: 21 }, (_, i) => ({
  value: String(i + 1),
  label: `${i + 1} ${i < 10 ? 'وجبات' : 'وجبة'}`,
}))
const TIMES = [
  { value: '', label: 'أي وقت' },
  { value: '30', label: 'لحد نص ساعة' },
  { value: '45', label: 'لحد 45 دقيقة' },
  { value: '60', label: 'لحد ساعة' },
] as const

/** What plan to make: by days (with meals per day) or a number of meals, plus budget and limits. */
export function PlanForm({
  initial,
  onSubmit,
  busy,
}: {
  initial?: MealPlanIn
  onSubmit: (request: MealPlanIn) => void
  busy: boolean
}) {
  const [mode, setMode] = useState<Mode>(initial?.meals ? 'meals' : 'days')
  const [days, setDays] = useState(String(initial?.days ?? 7))
  const [perDay, setPerDay] = useState(String(initial?.meals_per_day ?? 1))
  const [meals, setMeals] = useState(String(initial?.meals ?? 5))
  const [budget, setBudget] = useState(initial?.budget_egp ? String(initial.budget_egp) : '')
  const [minutes, setMinutes] = useState(initial?.max_minutes ? String(initial.max_minutes) : '')
  const [exclude, setExclude] = useState<string[]>(initial?.exclude ?? [])
  const [usePantry, setUsePantry] = useState(initial?.use_pantry ?? true)
  const budgetValue = Number(budget.replace(',', '.'))
  const budgetError = budget && !(budgetValue > 0) ? 'اكتب مبلغ أكبر من صفر.' : undefined

  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(e) => {
        e.preventDefault()
        if (budgetError) return
        onSubmit({
          ...(mode === 'days'
            ? { days: Number(days), meals_per_day: Number(perDay) as 1 | 2 | 3 }
            : { meals: Number(meals) }),
          ...(budget ? { budget_egp: budgetValue } : {}),
          ...(minutes ? { max_minutes: Number(minutes) } : {}),
          ...(exclude.length ? { exclude } : {}),
          use_pantry: usePantry,
        })
      }}
    >
      <Tabs
        label="نوع الخطة"
        value={mode}
        options={MODES}
        onChange={setMode}
        className="self-start"
      />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {mode === 'days' ? (
          <>
            <Select
              label="كام يوم؟"
              value={days}
              onChange={(e) => setDays(e.target.value)}
              options={DAYS}
            />
            <Select
              label="وجبات اليوم"
              value={perDay}
              onChange={(e) => setPerDay(e.target.value)}
              options={PER_DAY}
            />
          </>
        ) : (
          <Select
            label="كام وجبة؟"
            value={meals}
            onChange={(e) => setMeals(e.target.value)}
            options={MEALS}
          />
        )}
        <Input
          label="الميزانية (جنيه)"
          inputMode="decimal"
          dir="ltr"
          value={budget}
          onChange={(e) => setBudget(e.target.value)}
          placeholder="اختياري"
          error={budgetError}
        />
        <Select
          label="وقت الوجبة"
          value={minutes}
          onChange={(e) => setMinutes(e.target.value)}
          options={TIMES}
        />
      </div>
      <TagInput
        label="مش عايز"
        values={exclude}
        onChange={setExclude}
        tone="avoid"
        placeholder="اختياري، مثلاً: لحمة، سمك"
        hint="بتتضاف على حساسياتك المحفوظة للخطة دي بس."
      />
      <label className="flex items-center gap-2.5 text-sm">
        <input
          type="checkbox"
          checked={usePantry}
          onChange={(e) => setUsePantry(e.target.checked)}
          className="size-4 accent-[var(--mk-primary)]"
        />
        اخصم اللي في مطبخي من قايمة المشتريات
      </label>
      <Button type="submit" size="lg" loading={busy}>
        <Sparkles aria-hidden />
        اعمل الخطة
      </Button>
    </form>
  )
}
