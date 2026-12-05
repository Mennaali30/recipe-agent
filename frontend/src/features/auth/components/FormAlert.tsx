import type { ReactNode } from 'react'
import { CircleCheck, Info, TriangleAlert } from 'lucide-react'
import { cn } from '@/lib/cn'

type FormAlertProps = {
  tone?: 'error' | 'success' | 'info'
  children: ReactNode
}

const STYLES = {
  error: { box: 'border-bad/35 bg-bad/10', icon: 'text-bad-ink', Icon: TriangleAlert },
  success: { box: 'border-ok/35 bg-ok/10', icon: 'text-ok-ink', Icon: CircleCheck },
  info: { box: 'border-tertiary/35 bg-tertiary/10', icon: 'text-tertiary-ink', Icon: Info },
} as const

/** Message box above or inside a form. Errors are announced to screen readers. */
export function FormAlert({ tone = 'error', children }: FormAlertProps) {
  const { box, icon, Icon } = STYLES[tone]
  return (
    <div
      role={tone === 'error' ? 'alert' : 'status'}
      className={cn('flex gap-2.5 rounded-2xl border p-3 text-[13.5px] leading-relaxed', box)}
    >
      <Icon className={cn('mt-0.5 size-4 shrink-0', icon)} aria-hidden />
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  )
}
