import { useState } from 'react'
import { MessageCircle, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui'
import { errorMessage } from '@/lib/api'

type ChatHeaderProps = {
  canClear: boolean
  onClear: () => void
  isClearing: boolean
  clearError: unknown
}

/** Title, and "clear chat" with an inline yes / no (the viewer has no confirm() dialogs). */
export function ChatHeader({ canClear, onClear, isClearing, clearError }: ChatHeaderProps) {
  const [asking, setAsking] = useState(false)

  return (
    <header className="flex flex-wrap items-center justify-between gap-3 border-b border-line/80 px-5 py-3.5">
      <div className="flex items-center gap-2.5">
        <MessageCircle className="size-5 text-primary-ink" aria-hidden />
        <div>
          <h1 className="text-lg font-semibold">اسأل مطبخك</h1>
          <p className="hidden text-xs text-muted sm:block">
            الردود من Gemini، والأرقام من بيانات الوصفات
          </p>
        </div>
      </div>
      {canClear &&
        (asking ? (
          <div className="flex items-center gap-2 text-sm">
            <span className="text-muted">تمسح المحادثة كلها؟</span>
            <Button
              size="sm"
              variant="danger"
              loading={isClearing}
              onClick={() => {
                onClear()
                setAsking(false)
              }}
            >
              امسح
            </Button>
            <Button size="sm" variant="ghost" onClick={() => setAsking(false)}>
              لأ
            </Button>
          </div>
        ) : (
          <Button
            size="sm"
            variant="ghost"
            onClick={() => setAsking(true)}
            loading={isClearing}
            aria-label="امسح المحادثة"
            className="ms-auto"
          >
            <Trash2 aria-hidden />
            {/* icon only on phones, so the header stays one line */}
            <span className="hidden sm:inline">امسح المحادثة</span>
          </Button>
        ))}
      {Boolean(clearError) && (
        <p role="alert" className="w-full text-xs text-bad-ink">
          {errorMessage(clearError)}
        </p>
      )}
    </header>
  )
}
