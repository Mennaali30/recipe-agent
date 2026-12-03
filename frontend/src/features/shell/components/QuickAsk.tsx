import { useEffect } from 'react'
import { useNavigate } from 'react-router'
import { Sparkles } from 'lucide-react'

/** Focus the chat box once the (lazy) chat page has rendered it. */
function focusChatInput(tries = 40) {
  const input = document.getElementById('chat-input')
  if (input) input.focus()
  else if (tries > 0) window.setTimeout(() => focusChatInput(tries - 1), 50)
}

/**
 * "اسأل مطبخك" shortcut: a pill in the top bar and Ctrl+K / ⌘K from anywhere. Opens the chat
 * with the cursor already in the message box.
 */
export function QuickAsk() {
  const navigate = useNavigate()
  const open = () => {
    void navigate('/chat')
    focusChatInput()
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        void navigate('/chat')
        focusChatInput()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [navigate])

  return (
    <button
      type="button"
      onClick={open}
      aria-keyshortcuts="Control+K Meta+K"
      className="group/ask hidden h-10 items-center gap-2 rounded-full border border-line bg-surface/80 ps-3 pe-1.5 text-[13px] font-medium text-muted transition hover:border-primary/60 hover:text-fg md:inline-flex"
    >
      <Sparkles
        className="size-4 text-primary-ink transition-transform duration-300 group-hover/ask:rotate-12"
        aria-hidden
      />
      اسأل مطبخك
      <kbd
        dir="ltr"
        className="rounded-md border border-line bg-surface-2 px-1.5 py-0.5 font-sans text-[11px] text-muted"
      >
        Ctrl K
      </kbd>
    </button>
  )
}
