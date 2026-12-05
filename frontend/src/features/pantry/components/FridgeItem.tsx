import type { PantryItem } from '@/types/api'
import { cn } from '@/lib/cn'
import { displayQuantity } from '../display'
import { STATE_LABEL, itemStatus } from '../status'
import { ZONE_COLOR, type Zone } from '../zones'
import { ItemIcon } from './ItemIcon'

const STICKER = {
  expired: 'bg-bad',
  expiring: 'bg-warn',
  low: 'bg-secondary',
  ok: 'bg-ok',
} as const

type FridgeItemProps = {
  item: PantryItem
  zone: Zone
  selected: boolean
  onSelect: (item: PantryItem) => void
  /** bottles in the door are taller and narrower */
  tall?: boolean
}

/** One item as a jar / container with a coloured lid and a status sticker. */
export function FridgeItem({ item, zone, selected, onSelect, tall = false }: FridgeItemProps) {
  const status = itemStatus(item)
  const color = ZONE_COLOR[zone]

  return (
    <button
      type="button"
      aria-pressed={selected}
      aria-label={`${item.name}، ${displayQuantity(item)}، ${STATE_LABEL[status.state]}`}
      onClick={() => onSelect(item)}
      className={cn(
        'group relative flex flex-col items-center transition duration-200 hover:-translate-y-1.5 focus-visible:-translate-y-1.5',
        tall ? 'w-10 sm:w-16' : 'w-[60px] sm:w-[84px]',
        selected && '-translate-y-1.5',
      )}
    >
      <span
        aria-hidden
        className={cn(
          'h-2.5 rounded-t-md rounded-b-sm shadow-[inset_0_-2px_0_rgb(0_0_0/.15)]',
          tall ? 'w-2/5' : 'w-[70%]',
        )}
        style={{ background: color }}
      />
      <span
        className={cn(
          'relative flex w-full flex-col items-center gap-0.5 overflow-hidden border bg-surface/90 px-1 py-1.5 shadow-[0_6px_10px_-6px_rgb(0_0_0/.3)] sm:px-1.5 sm:py-2',
          tall
            ? 'min-h-[4.5rem] justify-end rounded-t-xl rounded-b-lg sm:min-h-24 sm:rounded-t-2xl sm:rounded-b-xl'
            : 'rounded-t-[10px] rounded-b-[14px]',
          selected ? 'border-primary ring-[3px] ring-primary/25' : 'border-line/80',
        )}
      >
        {/* glass shine */}
        <span aria-hidden className="absolute inset-y-1.5 start-1.5 w-1 rounded bg-white/55" />
        <span
          aria-hidden
          className={cn(
            'absolute end-0.5 top-0.5 size-2.5 rounded-full border-2 border-surface sm:end-1 sm:top-1 sm:size-3',
            STICKER[status.state],
          )}
        />
        <span
          aria-hidden
          className="grid size-6 place-items-center rounded-lg sm:size-8 sm:rounded-[10px]"
          style={{ background: `color-mix(in oklab, ${color} 16%, transparent)`, color }}
        >
          <ItemIcon identity={item.identity} name={item.name} className="size-3.5 sm:size-4" />
        </span>
        <span className="max-w-full truncate text-[10.5px] leading-tight font-semibold sm:text-[12.5px]">
          {item.name}
        </span>
        <span className="max-w-full truncate text-[9.5px] text-muted tabular sm:text-[11px]">
          {displayQuantity(item)}
        </span>
      </span>
    </button>
  )
}
