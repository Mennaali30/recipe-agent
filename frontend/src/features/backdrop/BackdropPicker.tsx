import { cn } from '@/lib/cn'
import { useBackdropStore } from './backdropStore'
import { BACKDROPS, ROTATE_MS } from './backgrounds'

/** Round thumbnails to pick the background photo; the active one shows a filling progress bar. */
export function BackdropPicker({ className }: { className?: string }) {
  const index = useBackdropStore((s) => s.index)
  const pickedAt = useBackdropStore((s) => s.pickedAt)
  const pick = useBackdropStore((s) => s.pick)

  return (
    <div
      role="group"
      aria-label="صورة الخلفية"
      className={cn('flex gap-1.5 rounded-full border border-line bg-surface/70 p-1', className)}
    >
      {BACKDROPS.map((b, i) => {
        const active = i === index
        return (
          <button
            key={b.key}
            type="button"
            aria-label={b.name}
            title={b.name}
            aria-pressed={active}
            onClick={() => pick(i)}
            className={cn(
              'relative size-7 overflow-hidden rounded-full border-2 bg-cover bg-center transition hover:scale-110',
              active ? 'border-primary' : 'border-transparent',
            )}
            style={{ backgroundImage: `url(${b.thumb})` }}
          >
            {active && (
              <span
                // key restarts the bar on every change
                key={`${index}-${pickedAt}`}
                className="absolute inset-s-0 bottom-0 h-0.75 bg-primary"
                style={{ animation: `mk-progress ${ROTATE_MS}ms linear both` }}
              />
            )}
          </button>
        )
      })}
    </div>
  )
}
