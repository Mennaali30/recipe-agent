import { useState } from 'react'
import { Database, MessageSquareX, RotateCcw } from 'lucide-react'
import { Button, Card } from '@/components/ui'
import { FormAlert } from '@/features/auth'
import { errorMessage } from '@/lib/api'
import { useProfileActions } from '../hooks/useProfileActions'

type Ask = 'history' | 'profile' | null

/** Clear the chat history or reset the preferences, each after an inline "are you sure?". */
export function DataCard({ userId }: { userId: string }) {
  const { clearHistory, resetProfile } = useProfileActions(userId)
  const [ask, setAsk] = useState<Ask>(null)
  const [done, setDone] = useState('')
  const error = clearHistory.error ?? resetProfile.error

  const run = (what: Exclude<Ask, null>) => {
    const action = what === 'history' ? clearHistory : resetProfile
    action.mutate(undefined, {
      onSuccess: () => {
        setAsk(null)
        setDone(what === 'history' ? 'اتمسحت المحادثة.' : 'رجّعنا التفضيلات للأول.')
      },
    })
  }

  const rows = [
    {
      key: 'history' as const,
      icon: MessageSquareX,
      title: 'امسح المحادثة',
      text: 'كل رسايل «اسأل مطبخك».',
      pending: clearHistory.isPending,
    },
    {
      key: 'profile' as const,
      icon: RotateCcw,
      title: 'رجّع التفضيلات للأول',
      text: 'الأسرة والميزانية والنظام. الحساسيات مش بتتمسح.',
      pending: resetProfile.isPending,
    },
  ]

  return (
    <Card>
      <Card.Header>
        <Card.Title>
          <Database aria-hidden />
          بياناتك
        </Card.Title>
      </Card.Header>
      <Card.Body>
        {rows.map(({ key, icon: Icon, title, text, pending }) => (
          <div
            key={key}
            className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-surface-2/70 p-3"
          >
            <div className="flex items-start gap-2.5">
              <Icon className="mt-0.5 size-4 shrink-0 text-muted" aria-hidden />
              <div>
                <p className="text-sm font-semibold">{title}</p>
                <p className="text-xs text-muted">{text}</p>
              </div>
            </div>
            {ask === key ? (
              <div className="flex gap-2" role="group" aria-label={`تأكيد: ${title}`}>
                <Button size="sm" variant="danger" loading={pending} onClick={() => run(key)}>
                  أيوه
                </Button>
                <Button size="sm" variant="ghost" onClick={() => setAsk(null)}>
                  لأ
                </Button>
              </div>
            ) : (
              <Button size="sm" variant="danger-ghost" onClick={() => setAsk(key)}>
                {title}
              </Button>
            )}
          </div>
        ))}
        {done && <FormAlert tone="success">{done}</FormAlert>}
        {Boolean(error) && <FormAlert>{errorMessage(error)}</FormAlert>}
      </Card.Body>
    </Card>
  )
}
