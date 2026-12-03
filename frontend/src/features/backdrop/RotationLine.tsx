import { cn } from '@/lib/cn'
import { useBackdropStore } from './backdropStore'
import { ROTATE_MS } from './backgrounds'

type RotationLineProps = {
  /** `x`: along a bottom edge, filling from the start side; `y`: along a side, filling downwards */
  axis: 'x' | 'y'
  /** position it, e.g. "inset-x-6 bottom-0" or "inset-y-6 start-0" (the parent is `relative`) */
  className?: string
}

/**
 * A thin saffron progress line that runs slowly until the next background photo, then restarts:
 * a faint track, and a fill that brightens towards its glowing tip.
 * Every RotationLine is keyed by the same photo index, so all of them run together.
 * Hidden for reduced motion (the photos don't rotate then).
 *
 * @example <RotationLine axis="y" className="inset-y-6 start-0" />
 */
export function RotationLine({ axis, className }: RotationLineProps) {
  const photo = useBackdropStore((s) => s.index)
  const x = axis === 'x'
  return (
    <span
      aria-hidden
      className={cn(
        'pointer-events-none absolute overflow-visible rounded-full bg-primary/12 motion-reduce:hidden',
        x ? 'h-0.5' : 'w-0.5',
        className,
      )}
    >
      <span
        key={photo}
        className={cn(
          'absolute inset-0 rounded-full shadow-[0_0_10px_1px] shadow-primary/45',
          // the gradient runs in the fill direction, so the leading tip is the brightest part
          x
            ? 'origin-right bg-linear-to-l from-primary/25 to-primary'
            : 'origin-top bg-linear-to-b from-primary/25 to-primary',
        )}
        style={{ animation: `${x ? 'mk-fill' : 'mk-fill-y'} ${ROTATE_MS}ms linear both` }}
      />
    </span>
  )
}
