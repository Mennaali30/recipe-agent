import type { KeyboardEvent, RefObject } from 'react'
import { ArrowUpLeft } from 'lucide-react'
import { cn } from '@/lib/cn'
import { MAX_MESSAGE_LENGTH } from '../api/chatApi'

type ChatComposerProps = {
  value: string
  onChange: (value: string) => void
  onSend: () => void
  disabled: boolean
  inputRef?: RefObject<HTMLTextAreaElement | null>
}

/**
 * Message box. Enter sends, Shift+Enter adds a line. Grows with the text (CSS field-sizing).
 * Kept controlled so a failed message can be put back for editing.
 */
export function ChatComposer({ value, onChange, onSend, disabled, inputRef }: ChatComposerProps) {
  const tooLong = value.length > MAX_MESSAGE_LENGTH
  const canSend = value.trim().length > 0 && !tooLong && !disabled

  function handleKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    // isComposing: don't send while an Arabic/IME keyboard is still composing a word
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault()
      if (canSend) onSend()
    }
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        if (canSend) onSend()
      }}
      className="flex flex-col gap-1"
    >
      <div className="flex items-end gap-2 rounded-2xl border border-line bg-surface/95 p-2 shadow-soft focus-within:border-primary focus-within:ring-4 focus-within:ring-primary/15">
        <label htmlFor="chat-input" className="sr-only">
          رسالتك
        </label>
        <textarea
          id="chat-input"
          ref={inputRef}
          dir="auto"
          rows={1}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="اكتب المكونات اللي عندك، أو اسأل عن أكلة…"
          className="field-sizing-content max-h-40 min-h-11 flex-1 resize-none bg-transparent px-2 py-2.5 text-[15px] text-fg outline-none placeholder:text-muted/70"
        />
        <button
          type="submit"
          disabled={!canSend}
          aria-label="ابعت"
          className="grid size-11 shrink-0 place-items-center rounded-xl bg-primary text-on-primary transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-45"
        >
          <ArrowUpLeft className="size-5" aria-hidden />
        </button>
      </div>
      <div className="flex justify-between px-2 text-[11.5px] text-muted">
        <span>Enter للإرسال · Shift+Enter لسطر جديد</span>
        {value.length > MAX_MESSAGE_LENGTH * 0.8 && (
          <span className={cn('tabular', tooLong && 'font-semibold text-bad-ink')}>
            {value.length} / {MAX_MESSAGE_LENGTH}
          </span>
        )}
      </div>
    </form>
  )
}
