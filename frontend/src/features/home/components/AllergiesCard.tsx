import { Link } from 'react-router'
import { ArrowLeft, ShieldCheck, ShieldQuestion } from 'lucide-react'
import { Card, Pill } from '@/components/ui'
import { useSession } from '@/features/auth'
import { allergenLabel, useProfileQuery } from '@/features/profile'
import { CardError, CardLoading } from './CardState'

/** Saved allergies: applied to every recipe and meal plan by the backend. */
export function AllergiesCard() {
  const { user } = useSession()
  const profile = useProfileQuery(user?.user_id)
  const allergies = profile.data?.allergies

  let body
  if (profile.isPending) {
    body = <CardLoading rows={1} />
  } else if (profile.isError) {
    body = <CardError error={profile.error} onRetry={() => void profile.refetch()} />
  } else if (allergies === null || allergies === undefined) {
    body = (
      <p className="flex items-center gap-2 text-sm text-warn-ink" role="alert">
        <ShieldQuestion className="size-5" aria-hidden />
        مقدرناش نقرا الحساسيات المحفوظة دلوقتي، فمش هنعرض وصفات لحد ما تتقري.
      </p>
    )
  } else if (allergies.length === 0) {
    body = (
      <p className="text-sm text-muted">مفيش حساسيات محفوظة. ضيفها عشان نستبعدها من كل الوصفات.</p>
    )
  } else {
    body = (
      <>
        <div className="flex flex-wrap gap-2">
          {allergies.map((a) => (
            <Pill key={a} tone="ok">
              <ShieldCheck aria-hidden />
              {allergenLabel(a)}
            </Pill>
          ))}
        </div>
        <p className="text-xs leading-relaxed text-muted">
          بنستبعدها من كل الوصفات والخطط. راجع ملصقات المنتجات دايماً.
        </p>
      </>
    )
  }

  return (
    <Card>
      <Card.Header>
        <Card.Title>
          <ShieldCheck aria-hidden />
          حساسياتك
        </Card.Title>
      </Card.Header>
      <Card.Body>
        {body}
        <Link
          to="/profile"
          className="inline-flex items-center gap-1.5 self-start text-sm font-semibold text-primary-ink hover:underline"
        >
          عدّل الحساسيات
          <ArrowLeft className="size-4" aria-hidden />
        </Link>
      </Card.Body>
    </Card>
  )
}
