import { useEffect, useRef, type ReactNode } from 'react'
import { usePrefersReducedMotion } from '@/hooks'
import type { ChatMessage } from '../types'
import { MessageBubble } from './MessageBubble'

type MessageListProps = {
  messages: ChatMessage[]
  /** typing bubble, failed message, pending card... shown after the messages */
  footer?: ReactNode
  /** changes whenever something is added at the bottom, to scroll it into view */
  scrollKey: string
}

/** Scrollable conversation that follows the newest message. */
export function MessageList({ messages, footer, scrollKey }: MessageListProps) {
  const endRef = useRef<HTMLDivElement>(null)
  const reduce = usePrefersReducedMotion()

  // keep the newest content in view (syncing with the DOM scroll position)
  useEffect(() => {
    endRef.current?.scrollIntoView({ block: 'end', behavior: reduce ? 'auto' : 'smooth' })
  }, [scrollKey, reduce])

  return (
    <div role="log" aria-label="المحادثة" aria-live="polite" className="flex flex-col gap-4">
      {messages.map((m) => (
        <MessageBubble key={m.id} message={m} />
      ))}
      {footer}
      <div ref={endRef} />
    </div>
  )
}
