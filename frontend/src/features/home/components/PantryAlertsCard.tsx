import { Link } from 'react-router'
import {
  AlarmClock,
  ArrowLeft,
  CircleCheck,
  OctagonX,
  PackageMinus,
  Refrigerator,
} from 'lucide-react'
import { Card, Pill, type PillTone } from '@/components/ui'
import { usePantryExpiring, usePantryLowStock } from '@/features/pantry'
import { formatExpiry, formatQuantity } from '@/lib/format'
import { buildPantryAlerts, type AlertKind } from '../pantryAlerts'
import { CardError, CardLoading } from './CardState'

const MAX_ROWS = 5

const KIND: Record<AlertKind, { tone: PillTone; icon: typeof AlarmClock; label: string }> = {
  expired: { tone: 'bad', icon: OctagonX, label: 'منتهي' },
  expiring: { tone: 'warn', icon: AlarmClock, label: 'قرب ينتهي' },
  low: { tone: 'missing', icon: PackageMinus, label: 'قرب يخلص' },
}

/** What needs attention in the pantry: expired, expiring within 3 days, low stock. */
export function PantryAlertsCard() {
  const expiring = usePantryExpiring(3)
  const low = usePantryLowStock()
  const alerts = buildPantryAlerts(expiring.data, low.data)

  let body
  if (expiring.isPending || low.isPending) {
    body = <CardLoading />
  } else if (expiring.isError || low.isError) {
    body = (
      <CardError
        error={expiring.error ?? low.error}
        onRetry={() => {
          void expiring.refetch()
          void low.refetch()
        }}
      />
    )
  } else if (alerts.length === 0) {
    body = (
      <p className="flex items-center gap-2 text-sm text-muted">
        <CircleCheck className="size-5 text-ok-ink" aria-hidden />
        مطبخك تمام: مفيش حاجة قربت تنتهي أو تخلص.
      </p>
    )
  } else {
    body = (
      <ul className="flex flex-col divide-y divide-line/70">
        {alerts.slice(0, MAX_ROWS).map(({ item, kind, days }) => {
          const { tone, icon: Icon, label } = KIND[kind]
          return (
            <li key={item.id} className="flex items-center gap-3 py-2.5 first:pt-0 last:pb-0">
              <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-surface-2 text-muted">
                <Icon className="size-4.5" aria-hidden />
              </span>
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="truncate font-semibold">{item.name}</span>
                <span className="text-xs text-muted tabular">
                  {formatQuantity(item.quantity, item.unit)}
                  {kind !== 'low' && days !== null && ` · ${formatExpiry(days)}`}
                </span>
              </span>
              <Pill tone={tone}>{label}</Pill>
            </li>
          )
        })}
        {alerts.length > MAX_ROWS && (
          <li className="pt-2.5 text-xs text-muted">و{alerts.length - MAX_ROWS} كمان في مطبخك</li>
        )}
      </ul>
    )
  }

  return (
    <Card>
      <Card.Header>
        <Card.Title>
          <Refrigerator aria-hidden />
          تنبيهات مطبخك
        </Card.Title>
        {alerts.length > 0 && (
          <Pill tone="warn" aria-label={`${alerts.length} تنبيهات`}>
            {alerts.length}
          </Pill>
        )}
      </Card.Header>
      <Card.Body>
        {body}
        <Link
          to="/pantry"
          className="inline-flex items-center gap-1.5 self-start text-sm font-semibold text-primary-ink hover:underline"
        >
          افتح مطبخي
          <ArrowLeft className="size-4" aria-hidden />
        </Link>
      </Card.Body>
    </Card>
  )
}
