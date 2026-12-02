import { Check, ShieldAlert, X } from 'lucide-react'
import { Button } from '@/components/ui'
import { errorMessage } from '@/lib/api'
import type { PendingAction } from '@/types/api'

type PendingCardProps = {
  action: PendingAction
  onConfirm: () => void
  onCancel: () => void
  isConfirming: boolean
  isCancelling: boolean
  error: unknown
}

/**
 * The assistant staged a sensitive action (throw away stock, set an amount, delete saved data)
 * and waits for the user. Buttons call /pending/confirm or /pending/cancel; typing "أيوه"
 * or "لأ" in the chat works too.
 */
export function PendingCard({
  action,
  onConfirm,
  onCancel,
  isConfirming,
  isCancelling,
  error,
}: PendingCardProps) {
  const busy = isConfirming || isCancelling
  return (
    <div
      role="alertdialog"
      aria-labelledby="pending-title"
      aria-describedby="pending-summary"
      className="mx-auto flex w-full max-w-xl flex-col gap-3 rounded-2xl border border-warn/45 bg-warn/10 p-4 shadow-soft backdrop-blur-md"
    >
      <p id="pending-title" className="flex items-center gap-2 text-sm font-semibold text-warn-ink">
        <ShieldAlert className="size-5" aria-hidden />
        محتاج تأكيدك قبل ما أنفّذ
      </p>
      <p id="pending-summary" dir="auto" className="font-medium">
        {action.summary_ar}
      </p>
      {Boolean(error) && (
        <p role="alert" className="text-[13px] text-bad-ink">
          {errorMessage(error)}
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        <Button onClick={onConfirm} loading={isConfirming} disabled={busy} className="flex-1">
          <Check aria-hidden />
          أيوه، نفّذ
        </Button>
        <Button
          variant="ghost"
          onClick={onCancel}
          loading={isCancelling}
          disabled={busy}
          className="flex-1"
        >
          <X aria-hidden />
          لأ، الغي
        </Button>
      </div>
      <p className="text-xs text-muted">الطلب بيفضل مستني 10 دقايق. لو كتبت رسالة تانية بيتلغي.</p>
    </div>
  )
}
