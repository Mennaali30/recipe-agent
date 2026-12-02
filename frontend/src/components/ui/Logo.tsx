import { cn } from '@/lib/cn'

type LogoProps = {
  /** show the name and tagline next to the mark */
  withText?: boolean
  className?: string
}

/** Brand mark: a steaming pot. Colours follow the theme. */
export function Logo({ withText = true, className }: LogoProps) {
  return (
    <span className={cn('inline-flex items-center gap-2.5', className)}>
      <svg width="40" height="40" viewBox="0 0 40 40" aria-hidden className="shrink-0">
        <rect width="40" height="40" rx="12" className="fill-primary" />
        <path
          d="M14 10c-1.6 1.8 1.6 3.2 0 5M20 9c-1.6 1.8 1.6 3.2 0 5M26 10c-1.6 1.8 1.6 3.2 0 5"
          fill="none"
          className="stroke-on-primary"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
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
          <span className="text-xs text-muted">اطبخ من اللي عندك</span>
        </span>
      ) : (
        <span className="sr-only">مطبخك</span>
      )}
    </span>
  )
}
