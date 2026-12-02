import { useOptimistic, useState, useTransition } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { chatApi } from '../api/chatApi'
import { chatKeys, useChatHistory } from '../api/queries'
import { nextClientKey, nextLocalId, type ChatMessage, type FailedMessage } from '../types'

type Outgoing = { text: string; clientKey: string }

/**
 * Everything the chat page needs.
 * - messages: the saved conversation + the message being sent (optimistic)
 * - send(text): one request to /chat; on success both messages are appended to the cache
 * - failed: the last message that got no answer, so the user can resend or edit it
 *
 * @example const chat = useChat(user.user_id); chat.send('عندي فراخ ورز')
 */
export function useChat(userId: string | undefined) {
  const queryClient = useQueryClient()
  const history = useChatHistory(userId)
  const [isSending, startTransition] = useTransition()
  const [failed, setFailed] = useState<FailedMessage | null>(null)
  const historyKey = chatKeys.history(userId ?? '')

  const saved: ChatMessage[] = history.data ?? []
  const [messages, addOptimistic] = useOptimistic(saved, (state, out: Outgoing) =>
    // already saved (the answer arrived): don't show it twice
    state.some((m) => m.clientKey === out.clientKey)
      ? state
      : [
          ...state,
          {
            id: nextLocalId(),
            role: 'user' as const,
            text: out.text,
            agent: null,
            optimistic: true,
            clientKey: out.clientKey,
          },
        ],
  )

  function append(...entries: ChatMessage[]) {
    queryClient.setQueryData<ChatMessage[]>(historyKey, (old = []) => [...old, ...entries])
  }

  function send(raw: string) {
    const text = raw.trim()
    if (!text || isSending || !userId) return
    setFailed(null)
    const clientKey = nextClientKey()
    startTransition(async () => {
      addOptimistic({ text, clientKey })
      try {
        const out = await chatApi.send(text)
        append(
          { id: nextLocalId(), role: 'user', text, agent: null, clientKey },
          { id: nextLocalId(), role: 'assistant', text: out.answer, agent: null },
        )
      } catch (error) {
        setFailed({ text, error })
      }
      // the answer may have staged (or dropped) an action that needs "yes / no"
      void queryClient.invalidateQueries({ queryKey: chatKeys.pending(userId) })
    })
  }

  /** Add a note from the app (e.g. after a confirm button) without calling the model. */
  function addAssistantNote(text: string) {
    append({ id: nextLocalId(), role: 'assistant', text, agent: 'app' })
  }

  return {
    messages,
    history,
    isSending,
    failed,
    dismissFailed: () => setFailed(null),
    send,
    addAssistantNote,
  }
}
