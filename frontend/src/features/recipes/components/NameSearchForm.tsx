import { useId, useState } from 'react'
import { Search } from 'lucide-react'
import { Button } from '@/components/ui'

const POPULAR = ['كشري', 'ملوخية', 'محشي', 'فتة', 'مسقعة', 'بسبوسة'] as const

type NameSearchFormProps = {
  initial: string
  onSearch: (name: string) => void
  isSearching: boolean
}

/** Find a dish by its name, with popular Egyptian dishes one tap away. */
export function NameSearchForm({ initial, onSearch, isSearching }: NameSearchFormProps) {
  const id = useId()
  const [name, setName] = useState(initial)

  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(e) => {
        e.preventDefault()
        if (name.trim()) onSearch(name)
      }}
    >
      <div className="flex flex-col gap-1.5">
        <label htmlFor={id} className="text-[13px] font-semibold">
          اسم الأكلة
        </label>
        <div className="flex gap-2">
          <input
            id={id}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="مثلاً: كشري، ملوخية بالفراخ"
            maxLength={100}
            className="h-11 min-w-0 flex-1 rounded-field border-[1.5px] border-line bg-surface px-3 text-fg outline-none placeholder:text-muted/70 focus:border-primary focus:ring-4 focus:ring-primary/18"
          />
          <Button type="submit" disabled={!name.trim()} loading={isSearching}>
            <Search aria-hidden />
            دوّر
          </Button>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="text-xs font-semibold text-muted">مشهور:</span>
        {POPULAR.map((dish) => (
          <button
            key={dish}
            type="button"
            onClick={() => {
              setName(dish)
              onSearch(dish)
            }}
            className="rounded-full border border-line bg-surface/70 px-3 py-1 text-[13px] transition hover:border-primary hover:text-primary-ink"
          >
            {dish}
          </button>
        ))}
      </div>
    </form>
  )
}
