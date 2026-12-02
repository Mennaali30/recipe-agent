import { ChefHat } from 'lucide-react'
import { cn } from '@/lib/cn'
import type { ChatMessage } from '../types'
import { MarkdownMessage } from './MarkdownMessage'

/** Small round mark for the assistant's messages. */
export function AssistantAvatar() {
  return (
    <span
      aria-hidden
      className="grid size-8 shrink-0 place-items-center rounded-xl bg-primary text-on-primary shadow-soft"
    >
      <ChefHat className="size-4" />
    </span>
  )
}

/** One message. User: saffron bubble on the start side. Assistant: avatar + markdown. */
export function MessageBubble({ message }: { message: ChatMessage }) {
  if (message.role === 'user') {
    return (
      <div className="flex justify-start">
        <p
          dir="auto"
          className={cn(
            'max-w-[85%] rounded-3xl rounded-ss-md bg-primary px-4 py-2.5 text-[14.5px] whitespace-pre-wrap text-on-primary shadow-soft',
            message.optimistic && 'opacity-80',
          )}
        >
          <span className="sr-only">إنت: </span>
          {message.text}
        </p>
      </div>
    )
  }

  return (
    <div className="flex items-start justify-end gap-2.5">
      <div className="max-w-[92%] min-w-0 rounded-3xl rounded-se-md border border-line/70 bg-surface/90 px-4 py-3 shadow-soft">
        <span className="sr-only">مطبخك: </span>
        <MarkdownMessage text={message.text} />
      </div>
      <AssistantAvatar />
    </div>
  )
}
