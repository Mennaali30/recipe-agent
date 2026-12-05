import type { PantryItem } from '@/types/api'
import { countByState } from '../status'

const MAGNETS = [
  { key: 'expired', label: 'منتهي', color: 'var(--mk-bad)' },
  { key: 'expiring', label: 'قرب ينتهي', color: 'var(--mk-warn)' },
  { key: 'low', label: 'قرب يخلص', color: 'var(--mk-secondary)' },
] as const

/** Fridge magnets with what needs attention. */
export function PantrySummary({ items }: { items: PantryItem[] }) {
  const counts = countByState(items)
  return (
    <ul aria-label="ملخص المطبخ" className="grid grid-cols-3 gap-2.5">
      {MAGNETS.map(({ key, label, color }) => (
        <li
          key={key}
          className="relative flex flex-col gap-0.5 rounded-2xl px-3 pt-3.5 pb-2.5 glass"
        >
          <span
            aria-hidden
            className="absolute start-1/2 -top-1.5 size-3.5 rounded-full shadow-[0_2px_4px_rgb(0_0_0/.25)] rtl:translate-x-1/2"
            style={{ background: color }}
          />
          <b className="font-display text-2xl leading-tight tabular" style={{ color }}>
            {counts[key]}
          </b>
          <span className="text-xs text-muted">{label}</span>
        </li>
      ))}
    </ul>
  )
}
