import { useEffect, useEffectEvent, useRef, useState } from 'react'
import { useSearchParams } from 'react-router'
import { PizzaLoader } from '@/components/ui'
import { useSession } from '@/features/auth'
import { usePendingAction } from '../api/queries'
import { ChatComposer } from '../components/ChatComposer'
import { ChatEmptyState } from '../components/ChatEmptyState'
import { ChatHeader } from '../components/ChatHeader'
import { FailedBubble } from '../components/FailedBubble'
import { MessageList } from '../components/MessageList'
import { PendingCard } from '../components/PendingCard'
import { TypingBubble } from '../components/TypingBubble'
import { CardError } from '../components/CardError'
import { useChat } from '../hooks/useChat'
import { useClearHistory } from '../hooks/useClearHistory'
import { usePendingActions } from '../hooks/usePendingActions'

/** "اسأل مطبخك": the conversation with the assistant. Opens with ?q= from the home page. */
export function ChatPage() {
  const { user } = useSession()
  const userId = user?.user_id
  const chat = useChat(userId)
  const pending = usePendingAction(userId)
  const actions = usePendingActions(userId, chat.addAssistantNote)
  const clear = useClearHistory(userId)
  const [draft, setDraft] = useState('')
  const inputRef = useRef<HTMLTextAreaElement>(null)
  const [params, setParams] = useSearchParams()
  const sentFromLink = useRef(false)

  function submit(text: string) {
    chat.send(text)
    setDraft('')
  }

  // A question typed on the home page arrives as ?q=: send it once, then clean the URL.
  const sendFromLink = useEffectEvent((q: string) => submit(q))
  useEffect(() => {
    const q = params.get('q')
    if (!q || sentFromLink.current || !chat.history.isSuccess) return
    sentFromLink.current = true
    setParams({}, { replace: true })
    sendFromLink(q)
  }, [params, setParams, chat.history.isSuccess])

  const action = pending.data ?? null
  const isEmpty = chat.messages.length === 0 && !chat.isSending && !chat.failed

  let body
  if (chat.history.isPending) {
    body = (
      <div className="m-auto">
        <PizzaLoader size={110} withPlate label="بنحمّل المحادثة" />
      </div>
    )
  } else if (chat.history.isError) {
    body = (
      <div className="m-auto">
        <CardError error={chat.history.error} onRetry={() => void chat.history.refetch()} />
      </div>
    )
  } else if (isEmpty) {
    body = <ChatEmptyState onPick={submit} />
  } else {
    body = (
      <MessageList
        messages={chat.messages}
        scrollKey={`${chat.messages.length}-${chat.isSending}-${chat.failed?.text ?? ''}-${action?.tool ?? ''}`}
        footer={
          <>
            {chat.isSending && <TypingBubble />}
            {chat.failed && (
              <FailedBubble
                failed={chat.failed}
                onRetry={() => submit(chat.failed?.text ?? '')}
                onEdit={() => {
                  setDraft(chat.failed?.text ?? '')
                  chat.dismissFailed()
                  inputRef.current?.focus()
                }}
                onDismiss={chat.dismissFailed}
              />
            )}
          </>
        }
      />
    )
  }

  return (
    <div className="flex h-[calc(100dvh-12.5rem)] min-h-[440px] flex-col overflow-hidden rounded-card glass lg:h-[calc(100dvh-7.5rem)]">
      <title>اسأل مطبخك · مطبخك</title>
      <ChatHeader
        canClear={chat.messages.length > 0}
        onClear={() => clear.mutate()}
        isClearing={clear.isPending}
        clearError={clear.error}
      />
      <div className="flex min-h-0 flex-1 flex-col overflow-y-auto px-4 py-5 sm:px-6">{body}</div>
      <div className="flex flex-col gap-3 border-t border-line/80 p-3 sm:p-4">
        {action && !chat.isSending && (
          <PendingCard
            action={action}
            onConfirm={() => actions.confirm.mutate(action)}
            onCancel={() => actions.cancel.mutate()}
            isConfirming={actions.confirm.isPending}
            isCancelling={actions.cancel.isPending}
            error={actions.confirm.error ?? actions.cancel.error}
          />
        )}
        <ChatComposer
          value={draft}
          onChange={setDraft}
          onSend={() => submit(draft)}
          disabled={chat.isSending || !userId}
          inputRef={inputRef}
        />
      </div>
    </div>
  )
}
