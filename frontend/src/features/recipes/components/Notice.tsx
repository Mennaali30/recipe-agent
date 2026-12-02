import type { ReactNode } from 'react'
import { Info, ShieldCheck, TriangleAlert } from 'lucide-react'
import { cn } from '@/lib/cn'

const STYLES = {
  info: { box: 'border-tertiary/35 bg-tertiary/10', Icon: Info, icon: 'text-tertiary-ink' },
  safe: { box: 'border-ok/35 bg-ok/10', Icon: ShieldCheck, icon: 'text-ok-ink' },
  warn: { box: 'border-warn/40 bg-warn/10', Icon: TriangleAlert, icon: 'text-warn-ink' },
} as const

/** One-line note above results (allergies applied, no Egyptian recipe, index down...). */
export function Notice({
  tone = 'info',
  children,
}: {
  tone?: keyof typeof STYLES
  children: ReactNode
}) {
  const { box, Icon, icon } = STYLES[tone]
  return (
    <div
      role="status"
      className={cn('flex gap-2.5 rounded-2xl border p-3 text-[13.5px] backdrop-blur-md', box)}
    >
      <Icon className={cn('mt-0.5 size-4 shrink-0', icon)} aria-hidden />
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  )
}
