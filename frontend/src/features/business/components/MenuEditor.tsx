import { Trash2 } from 'lucide-react'
import { IconButton } from '@/components/ui'
import type { MenuDish } from '../businessStore'

const numberOrNull = (v: string) => {
  const n = Number(v.replace(',', '.'))
  return v.trim() === '' || !Number.isFinite(n) ? null : n
}

/** Dishes in the menu: how many meals of each, and the selling price per meal (optional). */
export function MenuEditor({
  dishes,
  onChange,
}: {
  dishes: MenuDish[]
  onChange: (dishes: MenuDish[]) => void
}) {
  if (!dishes.length) {
    return (
      <p className="rounded-2xl bg-surface-2/70 p-4 text-center text-sm text-muted">
        المنيو فاضي. دوّر على طبق وضيفه.
      </p>
    )
  }
  const set = (i: number, patch: Partial<MenuDish>) =>
    onChange(dishes.map((d, j) => (j === i ? { ...d, ...patch } : d)))

  return (
    <ul className="flex flex-col gap-2">
      {dishes.map((d, i) => (
        <li
          key={d.recipe_id}
          className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-x-3 gap-y-2 rounded-2xl bg-surface-2/70 p-3 sm:grid-cols-[minmax(0,1fr)_7rem_8rem_auto]"
        >
          <span className="self-center font-semibold">{d.name}</span>
          <IconButton
            size="sm"
            label={`شيل ${d.name}`}
            onClick={() => onChange(dishes.filter((_, j) => j !== i))}
            className="sm:order-last"
          >
            <Trash2 />
          </IconButton>
          <label className="flex flex-col gap-1 text-xs font-semibold">
            عدد الوجبات
            <input
              inputMode="numeric"
              dir="ltr"
              value={d.meals || ''}
              onChange={(e) =>
                set(i, { meals: Math.max(0, Math.round(numberOrNull(e.target.value) ?? 0)) })
              }
              className="h-10 rounded-field border-[1.5px] border-line bg-surface px-3 text-sm text-fg tabular outline-none focus:border-primary"
            />
          </label>
          <label className="flex flex-col gap-1 text-xs font-semibold">
            سعر الوجبة (ج.م)
            <input
              inputMode="decimal"
              dir="ltr"
              value={d.price ?? ''}
              placeholder="مش للبيع"
              onChange={(e) => set(i, { price: numberOrNull(e.target.value) })}
              className="h-10 rounded-field border-[1.5px] border-line bg-surface px-3 text-sm text-fg tabular outline-none placeholder:text-muted/70 focus:border-primary"
            />
          </label>
        </li>
      ))}
    </ul>
  )
}
