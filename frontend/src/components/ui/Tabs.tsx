import type { LucideIcon } from 'lucide-react'
import { cn } from '@/lib/cn'

export interface TabOption<T extends string> {
  value: T
  label: string
  icon?: LucideIcon
}

type TabsProps<T extends string> = {
  label: string
  value: T
  options: readonly TabOption<T>[]
  onChange: (value: T) => void
  className?: string
}

/**
 * Segmented switch between a few views (ARIA tabs; arrow keys move between them).
 * @example <Tabs label="طريقة البحث" value={mode} onChange={setMode} options={MODES} />
 */
export function Tabs<T extends string>({
  label,
  value,
  options,
  onChange,
  className,
}: TabsProps<T>) {
  function move(step: number) {
    const i = options.findIndex((o) => o.value === value)
    const next = options[(i + step + options.length) % options.length]
    if (next) onChange(next.value)
  }

  return (
    <div
      role="tablist"
      aria-label={label}
      className={cn(
        'inline-flex gap-1 rounded-2xl border border-line bg-surface-2/70 p-1',
        className,
      )}
      onKeyDown={(e) => {
        // RTL: the visual "next" is to the left
        if (e.key === 'ArrowLeft') move(1)
        if (e.key === 'ArrowRight') move(-1)
      }}
    >
      {options.map(({ value: v, label: text, icon: Icon }) => {
        const active = v === value
        return (
          <button
            key={v}
            type="button"
            role="tab"
            aria-selected={active}
            tabIndex={active ? 0 : -1}
            onClick={() => onChange(v)}
            className={cn(
              'inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition',
              active ? 'bg-surface text-fg shadow-soft' : 'text-muted hover:text-fg',
            )}
          >
            {Icon && <Icon className="size-4" aria-hidden />}
            {text}
          </button>
        )
      })}
    </div>
  )
}
