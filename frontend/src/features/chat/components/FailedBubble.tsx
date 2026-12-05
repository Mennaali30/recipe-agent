import { Pencil, RotateCcw, TriangleAlert, X } from 'lucide-react'
import { Button, IconButton } from '@/components/ui'
import { errorMessage, isApiError } from '@/lib/api'
import type { FailedMessage } from '../types'

type FailedBubbleProps = {
  failed: FailedMessage
  onRetry: () => void
  onEdit: () => void
  onDismiss: () => void
}

/** A message that got no answer: why, and retry / edit / dismiss. Nothing typed is lost. */
export function FailedBubble({ failed, onRetry, onEdit, onDismiss }: FailedBubbleProps) {
  const quota = isApiError(failed.error) && failed.error.status === 429
  return (
    <div className="flex flex-col items-start gap-2">
      <p
        dir="auto"
        className="max-w-[85%] rounded-3xl rounded-ss-md border border-dashed border-bad/50 bg-bad/8 px-4 py-2.5 text-[14.5px] whitespace-pre-wrap"
      >
        {failed.text}
      </p>
      <div
        role="alert"
        className="flex max-w-[85%] flex-wrap items-center gap-2 rounded-2xl bg-surface/90 px-3 py-2 text-[13px] shadow-soft"
      >
        <TriangleAlert className="size-4 shrink-0 text-bad-ink" aria-hidden />
        <span className="text-muted">{errorMessage(failed.error)}</span>
        {!quota && (
          <Button size="sm" variant="secondary" onClick={onRetry}>
            <RotateCcw aria-hidden />
            ابعت تاني
          </Button>
        )}
        <Button size="sm" variant="ghost" onClick={onEdit}>
          <Pencil aria-hidden />
          عدّل
        </Button>
        <IconButton size="sm" label="اخفي" onClick={onDismiss} className="border-0">
          <X />
        </IconButton>
      </div>
    </div>
  )
}
