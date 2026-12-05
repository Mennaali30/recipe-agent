import type { PantryItem } from '@/types/api'
import { cn } from '@/lib/cn'
import { eggCount } from '../display'
import { itemStatus } from '../status'

const SLOTS = 12

/** The egg tray in the fridge door: one egg per slot (up to 12), tap to see the item. */
export function EggTray({
  item,
  selected,
  onSelect,
}: {
  item: PantryItem
  selected: boolean
  onSelect: (item: PantryItem) => void
}) {
  const count = eggCount(item) ?? 0
  const status = itemStatus(item)
  const shown = Math.min(count, SLOTS)

  return (
    <div className="mx-auto flex w-full max-w-[13rem] flex-col gap-1">
      <button
        type="button"
        aria-pressed={selected}
        aria-label={`بيض، حوالي ${count} بيضات`}
        onClick={() => onSelect(item)}
        className={cn(
          'relative grid grid-cols-4 gap-1 rounded-xl border bg-surface/70 p-2 transition',
          selected
            ? 'border-primary ring-[3px] ring-primary/25'
            : 'border-line/80 hover:border-primary/50',
        )}
      >
        {Array.from({ length: SLOTS }, (_, i) => (
          <span
            key={i}
            aria-hidden
            className={cn(
              'aspect-square',
              i < shown
                ? 'rounded-[50%_50%_46%_46%/58%_58%_42%_42%] bg-[radial-gradient(circle_at_35%_30%,#FFF8EC,#EBD6B5)] shadow-[0_2px_3px_rgb(0_0_0/.18)]'
                : 'rounded-full bg-line/60 shadow-[inset_0_2px_3px_rgb(0_0_0/.12)]',
            )}
          />
        ))}
        {status.state !== 'ok' && (
          <span
            aria-hidden
            className={cn(
              'absolute -end-1.5 -top-1.5 size-3.5 rounded-full border-2 border-surface',
              status.state === 'expired'
                ? 'bg-bad'
                : status.state === 'expiring'
                  ? 'bg-warn'
                  : 'bg-secondary',
            )}
          />
        )}
      </button>
      <span className="text-center text-[11.5px] text-muted tabular">
        بيض · ≈ {count}
        {count > SLOTS ? ` (${SLOTS}+)` : ''}
      </span>
    </div>
  )
}
