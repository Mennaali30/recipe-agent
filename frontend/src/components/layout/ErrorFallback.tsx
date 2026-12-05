import { RotateCcw, TriangleAlert } from 'lucide-react'
import type { FallbackProps } from 'react-error-boundary'
import { Button, Card } from '@/components/ui'
import { errorMessage } from '@/lib/api'

/**
 * Shown by an ErrorBoundary when a part of the page crashes. The rest of the app keeps working.
 * @example <ErrorBoundary FallbackComponent={ErrorFallback}>...</ErrorBoundary>
 */
export function ErrorFallback({ error, resetErrorBoundary }: FallbackProps) {
  return (
    <div role="alert" className="grid min-h-[40vh] place-items-center p-6">
      <Card className="w-full max-w-md">
        <Card.Body className="items-center text-center">
          <span className="grid size-14 place-items-center rounded-2xl bg-bad/12 text-bad-ink">
            <TriangleAlert className="size-7" aria-hidden />
          </span>
          <h2 className="text-xl font-semibold">حصلت مشكلة في الجزء ده</h2>
          <p className="text-muted">{errorMessage(error)}</p>
          <Button onClick={resetErrorBoundary}>
            <RotateCcw aria-hidden />
            جرّب تاني
          </Button>
        </Card.Body>
      </Card>
    </div>
  )
}
