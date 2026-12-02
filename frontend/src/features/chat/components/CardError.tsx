import { RotateCcw } from 'lucide-react'
import { Button } from '@/components/ui'
import { errorMessage } from '@/lib/api'

/** The conversation could not be loaded: why, and a retry button. */
export function CardError({ error, onRetry }: { error: unknown; onRetry: () => void }) {
  return (
    <div role="alert" className="flex flex-col items-center gap-3 text-center text-sm">
      <p className="text-muted">{errorMessage(error)}</p>
      <Button size="sm" variant="ghost" onClick={onRetry}>
        <RotateCcw aria-hidden />
        جرّب تاني
      </Button>
    </div>
  )
}
