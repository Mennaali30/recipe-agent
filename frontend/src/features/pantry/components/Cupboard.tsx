import { Archive } from 'lucide-react'
import type { PantryItem } from '@/types/api'
import { cn } from '@/lib/cn'
import { displayQuantity } from '../display'
import { itemStatus } from '../status'

/** How full the jar looks: relative to 3x its low-stock threshold when there is one. */
function fillLevel(item: PantryItem): number {
  if (item.low_stock_threshold)
    return Math.max(0.08, Math.min(1, item.quantity / (item.low_stock_threshold * 3)))
  return 0.7
}

/** Dry goods (rice, pasta, lentils, oil, sugar...) as glass jars on a wooden shelf. */
export function Cupboard({
  items,
  selectedId,
  onSelect,
}: {
  items: PantryItem[]
  selectedId: number | null
  onSelect: (item: PantryItem) => void
}) {
  return (
    <section aria-label="الدولاب" className="overflow-hidden rounded-[22px] px-4 pt-4 glass">
      <div className="mb-3 flex items-center justify-between text-[12.5px] font-semibold text-fg/70">
        <span className="flex items-center gap-1.5">
          <Archive className="size-4" aria-hidden />
          الدولاب
        </span>
        <span className="text-xs font-medium text-muted">حاجات ناشفة</span>
      </div>
      <div className="flex flex-wrap items-end justify-around gap-3 px-1.5">
        {items.length === 0 && <span className="pb-4 text-xs text-muted/80">الدولاب فاضي</span>}
        {items.map((item) => {
          const low = itemStatus(item).low
          return (
            <button
              key={item.id}
              type="button"
              aria-pressed={item.id === selectedId}
              aria-label={`${item.name}، ${displayQuantity(item)}${low ? '، قرب يخلص' : ''}`}
              onClick={() => onSelect(item)}
              className="group flex flex-col items-center gap-1 text-xs font-semibold"
            >
              <span
                aria-hidden
                className={cn(
                  'relative h-16 w-12 overflow-hidden rounded-t-[10px] rounded-b-xl border-[1.5px] bg-surface/50 transition group-hover:-translate-y-1',
                  item.id === selectedId
                    ? 'border-primary ring-[3px] ring-primary/25'
                    : 'border-fg/20',
                )}
              >
                <span className="absolute inset-x-1.5 -top-px h-2 rounded-b bg-[var(--mk-wood-b)]" />
                <span
                  className={cn(
                    'absolute inset-x-0 bottom-0',
                    low ? 'bg-secondary/60' : 'bg-primary/45',
                  )}
                  style={{ height: `${fillLevel(item) * 100}%` }}
                />
              </span>
              <span className="max-w-16 truncate">{item.name}</span>
              <small className="max-w-16 truncate text-[11px] font-medium text-muted tabular">
                {displayQuantity(item)}
              </small>
            </button>
          )
        })}
      </div>
      <div
        aria-hidden
        className="-mx-4 mt-2.5 h-4 bg-[linear-gradient(180deg,var(--mk-wood-a),var(--mk-wood-b))] shadow-[0_6px_10px_-4px_rgb(0_0_0/.3)]"
      />
    </section>
  )
}
