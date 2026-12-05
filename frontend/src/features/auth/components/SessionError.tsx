import { RotateCcw, WifiOff } from 'lucide-react'
import { Button, Card } from '@/components/ui'
import { errorMessage } from '@/lib/api'

/** The saved login could not be checked (server down, no internet). The token is kept. */
export function SessionError({ error, onRetry }: { error: unknown; onRetry: () => void }) {
  return (
    <div className="grid min-h-dvh place-items-center p-6">
      <Card className="w-full max-w-md">
        <Card.Body className="items-center py-8 text-center">
          <span className="grid size-14 place-items-center rounded-2xl bg-warn/14 text-warn-ink">
            <WifiOff className="size-7" aria-hidden />
          </span>
          <h1 className="text-xl font-semibold">مش قادرين نتأكد من حسابك دلوقتي</h1>
          <p className="text-muted">{errorMessage(error)}</p>
          <Button onClick={onRetry}>
            <RotateCcw aria-hidden />
            جرّب تاني
          </Button>
        </Card.Body>
      </Card>
    </div>
  )
}
