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

const WISPS = [
  'M14 10c-1.6 1.8 1.6 3.2 0 5',
  'M20 9c-1.6 1.8 1.6 3.2 0 5',
  'M26 10c-1.6 1.8 1.6 3.2 0 5',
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
        {WISPS.map((d, i) => (
          <path
            key={d}
            d={d}
            fill="none"
            className={cn('stroke-on-primary', animated && 'steam-wisp')}
            style={animated ? { animationDelay: `${i * 0.45}s` } : undefined}
            strokeWidth="1.8"
            strokeLinecap="round"
          />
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
