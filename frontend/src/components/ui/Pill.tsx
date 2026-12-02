import type { ComponentProps } from 'react'
import { cn } from '@/lib/cn'

export type PillTone =
  'neutral' | 'subtle' | 'ok' | 'warn' | 'bad' | 'brand' | 'have' | 'missing' | 'onPhoto'

type PillProps = ComponentProps<'span'> & {
  tone?: PillTone
}

const TONES: Record<PillTone, string> = {
  neutral: 'bg-surface text-fg',
  /** quieter grey chip on a card surface */
  subtle: 'bg-surface-2 text-fg',
  /** on top of a dark food photo (hero) */
  onPhoto: 'bg-white/15 text-[#FFF5E6] backdrop-blur-sm',
  ok: 'bg-ok/15 text-ok-ink',
  warn: 'bg-warn/16 text-warn-ink',
  bad: 'bg-bad/15 text-bad-ink',
  brand: 'bg-primary text-on-primary',
  /** an ingredient the user has */
  have: 'bg-tertiary/14 text-tertiary-ink font-medium',
  /** an ingredient the user is missing */
  missing: 'border border-dashed border-secondary/60 text-secondary-ink font-medium',
}

/**
 * Small status label or ingredient chip. Put a lucide icon inside for an icon pill.
 * @example <Pill tone="warn"><AlarmClock />قرب ينتهي</Pill>
 * @example <Pill tone="have">رز</Pill>
 */
export function Pill({ tone = 'neutral', className, ...rest }: PillProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap [&_svg]:size-3.5',
        TONES[tone],
        className,
      )}
      {...rest}
    />
  )
}
