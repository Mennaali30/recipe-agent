import { cn } from '@/lib/cn'

type LogoProps = {
  /** show the name and tagline next to the mark */
  withText?: boolean
  /** steam rises from the pot (off automatically for reduced motion) */
  animated?: boolean
  /** hide the tagline with a smooth collapse (e.g. the top bar once you scroll) */
  compact?: boolean
  className?: string
}

/** One steam wisp (a tall S curl + a small curl beside it), drawn in a 6x12 box, base at the bottom. */
const WISP =
  'M2.2 12C0.2 9.6 0.4 7.4 2 5.6C3.4 4 4 2.2 3.2 0C5.6 2.4 5.8 5 4.2 7C3 8.6 2.6 10 3.2 12Z' +
  'M3.7 12C3 10.8 3.3 9.8 4.2 8.8C4.8 8.1 5 7.2 4.8 6.4C6 7.6 6.1 9.2 5.2 10.4C4.7 11 4.2 11.5 3.7 12Z'

/** Where each wisp sits above the pot, and its own rhythm so the three never move in step. */
const WISPS = [
  { at: 'translate(10.6 5.4) scale(0.95)', delay: '0s', duration: '3.4s' },
  { at: 'translate(16.9 3.8) scale(1.1)', delay: '-1.3s', duration: '3.9s' },
  { at: 'translate(24.6 5.4) scale(0.95)', delay: '-2.4s', duration: '3.1s' },
]

/**
 * Brand mark: a steaming pot. Colours follow the theme.
 * @example <Logo animated compact={scrolled} />
 */
export function Logo({ withText = true, animated = false, compact = false, className }: LogoProps) {
  return (
    <span className={cn('group/logo inline-flex items-center gap-2.5', className)}>
      <svg
        width="40"
        height="40"
        viewBox="0 0 40 40"
        aria-hidden
        className={cn(
          'shrink-0',
          animated &&
            'transition-transform duration-300 ease-out group-hover/logo:-translate-y-0.5 group-hover/logo:rotate-[-4deg] motion-reduce:transition-none',
        )}
      >
        <rect width="40" height="40" rx="12" className="fill-primary" />
        {WISPS.map((w) => (
          <g key={w.at} transform={w.at}>
            <path
              d={WISP}
              className={cn('fill-on-primary', animated && 'steam-wisp')}
              style={
                animated ? { animationDelay: w.delay, animationDuration: w.duration } : undefined
              }
            />
          </g>
        ))}
        <path d="M9 19h22v4a8 8 0 0 1-8 8h-6a8 8 0 0 1-8-8z" className="fill-on-primary" />
        <path
          d="M6 20.5h3M31 20.5h3"
          className="stroke-on-primary"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
      {withText ? (
        <span className="flex flex-col">
          <span className="font-display text-2xl leading-none font-bold">مطبخك</span>
          <span
            className={cn(
              'grid text-xs text-muted transition-[grid-template-rows,opacity] duration-300',
              compact ? 'grid-rows-[0fr] opacity-0' : 'grid-rows-[1fr] opacity-100',
            )}
          >
            <span className="overflow-hidden">اطبخ من اللي عندك</span>
          </span>
        </span>
      ) : (
        <span className="sr-only">مطبخك</span>
      )}
    </span>
  )
}
