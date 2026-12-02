import type { ComponentProps } from 'react'
import { cn } from '@/lib/cn'

/**
 * Shimmering placeholder while content loads. Size it with classes.
 * @example <Skeleton className="h-3 w-3/4" />
 */
export function Skeleton({ className, ...rest }: ComponentProps<'div'>) {
  return (
    <div
      aria-hidden
      className={cn(
        'animate-shimmer rounded-lg bg-[linear-gradient(90deg,var(--mk-surface-2)_0%,color-mix(in_oklab,var(--mk-surface-2)_40%,var(--mk-surface))_50%,var(--mk-surface-2)_100%)] bg-size-[200%_100%]',
        className,
      )}
      {...rest}
    />
  )
}
