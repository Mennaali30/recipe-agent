import type { PantryItem } from '@/types/api'
import { Card, Pill } from '@/components/ui'
import { cn } from '@/lib/cn'
import { formatExpiry } from '@/lib/format'
import { displayQuantity } from '../display'
import { STATE_LABEL, STATE_TONE, itemStatus, type ItemState } from '../status'
import { ItemIcon } from './ItemIcon'

const ORDER: Record<ItemState, number> = { expired: 0, expiring: 1, low: 2, ok: 3 }

/** The same items as a plain list, what needs attention first (easier on small screens). */
export function PantryList({
  items,
  selectedId,
  onSelect,
}: {
  items: PantryItem[]
  selectedId: number | null
  onSelect: (item: PantryItem) => void
}) {
  const rows = items
    .map((item) => ({ item, status: itemStatus(item) }))
    .sort(
      (a, b) =>
        ORDER[a.status.state] - ORDER[b.status.state] ||
        a.item.name.localeCompare(b.item.name, 'ar'),
    )

  return (
    <Card>
      <ul className="divide-y divide-line/70">
        {rows.map(({ item, status }) => {
          return (
            <li key={item.id}>
              <button
                type="button"
                aria-pressed={item.id === selectedId}
                onClick={() => onSelect(item)}
                className={cn(
                  'flex w-full items-center gap-3 px-5 py-3 text-start transition hover:bg-surface-2/60',
                  item.id === selectedId && 'bg-primary/8',
                )}
              >
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-surface-2 text-muted">
                  <ItemIcon identity={item.identity} name={item.name} className="size-5" />
                </span>
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate font-semibold">{item.name}</span>
                  <span className="text-xs text-muted tabular">
                    {displayQuantity(item)}
                    {status.days !== null && ` · ${formatExpiry(status.days)}`}
                  </span>
                </span>
                <Pill tone={STATE_TONE[status.state]}>{STATE_LABEL[status.state]}</Pill>
              </button>
            </li>
          )
        })}
      </ul>
    </Card>
  )
}
