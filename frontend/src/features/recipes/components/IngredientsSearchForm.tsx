import { useState } from 'react'
import { Plus, Refrigerator, Search, ShieldPlus } from 'lucide-react'
import { Button, Select, TagInput } from '@/components/ui'
import { usePantryList } from '@/features/pantry'
import type { IngredientsQuery } from '../hooks/useRecipeSearchState'

const TIMES = [
  { value: '', label: 'أي وقت' },
  { value: '15', label: 'لحد 15 دقيقة' },
  { value: '30', label: 'لحد نص ساعة' },
  { value: '45', label: 'لحد 45 دقيقة' },
  { value: '60', label: 'لحد ساعة' },
  { value: '120', label: 'لحد ساعتين' },
] as const

const MAX_PANTRY_SUGGESTIONS = 10

type IngredientsSearchFormProps = {
  initial: IngredientsQuery
  onSearch: (query: IngredientsQuery) => void
  isSearching: boolean
}

/** Ingredients as chips, one-tap adds from the pantry, a time limit, and extra things to avoid. */
export function IngredientsSearchForm({
  initial,
  onSearch,
  isSearching,
}: IngredientsSearchFormProps) {
  const [ingredients, setIngredients] = useState(initial.ingredients)
  const [minutes, setMinutes] = useState(initial.maxMinutes ? String(initial.maxMinutes) : '')
  const [exclude, setExclude] = useState(initial.exclude)
  const [showExclude, setShowExclude] = useState(initial.exclude.length > 0)
  const pantry = usePantryList()

  const fromPantry = (pantry.data ?? [])
    .map((i) => i.name)
    .filter((name) => !ingredients.includes(name))
    .slice(0, MAX_PANTRY_SUGGESTIONS)

  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(e) => {
        e.preventDefault()
        if (ingredients.length)
          onSearch({ ingredients, maxMinutes: minutes ? Number(minutes) : null, exclude })
      }}
    >
      <TagInput
        label="عندك إيه؟"
        values={ingredients}
        onChange={setIngredients}
        placeholder="اكتب مكوّن ودوس Enter، مثلاً: فراخ"
        hint="بالعربي أو بالإنجليزي. الملح والزيت والمية محسوبين إنهم عندك."
      />

      {fromPantry.length > 0 && (
        <div className="flex flex-col gap-2">
          <span className="flex items-center gap-1.5 text-xs font-semibold text-muted">
            <Refrigerator className="size-4" aria-hidden />
            من مطبخك
          </span>
          <div className="flex flex-wrap gap-1.5">
            {fromPantry.map((name) => (
              <button
                key={name}
                type="button"
                onClick={() => setIngredients((v) => [...v, name])}
                className="inline-flex items-center gap-1 rounded-full border border-dashed border-tertiary/50 px-2.5 py-1 text-[13px] text-tertiary-ink transition hover:bg-tertiary/10"
              >
                <Plus className="size-3.5" aria-hidden />
                {name}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-[minmax(0,14rem)_1fr] sm:items-end">
        <Select
          label="الوقت"
          value={minutes}
          onChange={(e) => setMinutes(e.target.value)}
          options={TIMES}
        />
        {!showExclude && (
          <Button
            variant="ghost"
            onClick={() => setShowExclude(true)}
            className="justify-self-start"
          >
            <ShieldPlus aria-hidden />
            حساسية أو حاجة مش عايزها؟
          </Button>
        )}
      </div>

      {showExclude && (
        <TagInput
          label="استبعد"
          values={exclude}
          onChange={setExclude}
          tone="avoid"
          placeholder="مثلاً: لبن، مكسرات"
          hint="بتتضاف على حساسياتك المحفوظة للبحث ده بس."
        />
      )}

      <Button type="submit" size="lg" disabled={!ingredients.length} loading={isSearching}>
        <Search aria-hidden />
        دوّر على وصفات
      </Button>
    </form>
  )
}
