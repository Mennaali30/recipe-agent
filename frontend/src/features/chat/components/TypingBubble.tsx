import { useEffect, useState } from 'react'
import { PizzaLoader } from '@/components/ui'
import { usePrefersReducedMotion } from '@/hooks'
import { AssistantAvatar } from './MessageBubble'

// Generic phrases: the backend does not report real progress, so these only show it is working.
const PHRASES = ['بفهم طلبك…', 'بدوّر في الوصفات…', 'بحسب التكلفة…', 'بكتبلك الرد…'] as const
const STEP_MS = 2200

/** "The assistant is answering" bubble: the pizza loader with rotating phrases. */
export function TypingBubble() {
  const reduce = usePrefersReducedMotion()
  const [step, setStep] = useState(0)

  useEffect(() => {
    if (reduce) return
    const id = window.setInterval(
      () => setStep((s) => Math.min(s + 1, PHRASES.length - 1)),
      STEP_MS,
    )
    return () => window.clearInterval(id)
  }, [reduce])

  return (
    <div className="flex items-center justify-end gap-2.5" role="status" aria-live="polite">
      <div className="flex items-center gap-3 rounded-3xl rounded-se-md border border-line/70 bg-surface/90 px-4 py-2.5 shadow-soft">
        <PizzaLoader size={30} />
        <span className="text-sm text-muted">{PHRASES[step]}</span>
      </div>
      <AssistantAvatar />
    </div>
  )
}
