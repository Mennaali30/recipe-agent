import { RotateCcw } from 'lucide-react'
import { Button, Skeleton } from '@/components/ui'
import { errorMessage } from '@/lib/api'

/** Skeleton rows while a home card loads. */
export function CardLoading({ rows = 3 }: { rows?: number }) {
  return (
    <div className="flex flex-col gap-3" aria-busy="true" aria-label="بيحمّل">
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="flex items-center gap-3">
          <Skeleton className="size-9 rounded-xl" />
          <div className="flex flex-1 flex-col gap-1.5">
            <Skeleton className="h-3 w-1/2" />
            <Skeleton className="h-2.5 w-1/3" />
          </div>
        </div>
      ))}
    </div>
  )
}

/** Error inside a home card, with a retry button. The rest of the page keeps working. */
export function CardError({ error, onRetry }: { error: unknown; onRetry: () => void }) {
  return (
    <div role="alert" className="flex flex-col items-start gap-3 text-sm">
      <p className="text-muted">{errorMessage(error)}</p>
      <Button size="sm" variant="ghost" onClick={onRetry}>
        <RotateCcw aria-hidden />
        جرّب تاني
      </Button>
    </div>
  )
}
