import { useState } from 'react'
import { Check, ListOrdered } from 'lucide-react'
import { Card } from '@/components/ui'
import { cn } from '@/lib/cn'

/** Numbered steps. Tap a step to mark it done while cooking (kept on this page only). */
export function StepsList({ steps }: { steps: string[] }) {
  const [done, setDone] = useState<ReadonlySet<number>>(new Set())
  const toggle = (i: number) =>
    setDone((prev) => {
      const next = new Set(prev)
      if (next.has(i)) next.delete(i)
      else next.add(i)
      return next
    })

  return (
    <Card>
      <Card.Header>
        <Card.Title>
          <ListOrdered aria-hidden />
          الخطوات
        </Card.Title>
        {done.size > 0 && (
          <span className="text-xs text-muted tabular">
            خلصت {done.size} من {steps.length}
          </span>
        )}
      </Card.Header>
      <ol className="flex flex-col gap-2 p-4">
        {steps.map((step, i) => {
          const isDone = done.has(i)
          return (
            <li key={i}>
              <button
                type="button"
                aria-pressed={isDone}
                onClick={() => toggle(i)}
                className={cn(
                  'flex w-full items-start gap-3 rounded-2xl p-3 text-start transition hover:bg-surface-2/70',
                  isDone && 'opacity-60',
                )}
              >
                <span
                  className={cn(
                    'grid size-8 shrink-0 place-items-center rounded-full font-display text-sm font-bold',
                    isDone ? 'bg-ok text-white' : 'bg-primary/14 text-primary-ink',
                  )}
                >
                  {isDone ? (
                    <Check className="size-4" aria-hidden />
                  ) : (
                    <span className="tabular">{i + 1}</span>
                  )}
                </span>
                <span dir="auto" className={cn('pt-1 leading-relaxed', isDone && 'line-through')}>
                  {step}
                </span>
              </button>
            </li>
          )
        })}
      </ol>
    </Card>
  )
}
