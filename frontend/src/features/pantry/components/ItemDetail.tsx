import { useState } from 'react'
import { Link } from 'react-router'
import { ChefHat, Minus, PencilLine, Trash2, TriangleAlert } from 'lucide-react'
import { Button, Card, Pill } from '@/components/ui'
import { formatExpiry, formatQuantity } from '@/lib/format'
import type { PantryItem } from '@/types/api'
import { displayQuantity, eggCount } from '../display'
import { usePantryMutations } from '../hooks/usePantryMutations'
import { pantryErrorMessage } from '../pantryErrors'
import { STATE_LABEL, STATE_TONE, itemStatus } from '../status'
import { unitsForBase } from '../units'
import { ZONE_COLOR, zoneOf } from '../zones'
import { ItemIcon } from './ItemIcon'
import { QuantityForm } from './QuantityForm'

type Mode = 'idle' | 'use' | 'set' | 'discard'

/** Selected item: amount, expiry, status, and what you can do with it. */
export function ItemDetail({ item, onDone }: { item: PantryItem; onDone: (note: string) => void }) {
  const [mode, setMode] = useState<Mode>('idle')
  const { use, set, discard } = usePantryMutations()
  const status = itemStatus(item)
  const finish = (note: string) => {
    setMode('idle')
    onDone(note)
  }
  const color = ZONE_COLOR[zoneOf(item.identity, item.name)]
  const eggs = eggCount(item)
  // eggs are stored in grams by the backend, but people count them
  const units = unitsForBase(item.unit).map((u) =>
    eggs !== null && u.value === 'piece' ? { ...u, label: 'بيضة' } : u,
  )
  const defaultUnit =
    eggs !== null
      ? 'piece'
      : item.unit === 'g' && item.quantity >= 1000
        ? 'kg'
        : item.unit === 'ml' && item.quantity >= 1000
          ? 'l'
          : item.unit

  return (
    <Card>
      <Card.Body>
        <div className="flex items-center gap-3">
          <span
            aria-hidden
            className="grid size-13 shrink-0 place-items-center rounded-2xl"
            style={{ background: `color-mix(in oklab, ${color} 16%, transparent)`, color }}
          >
            <ItemIcon identity={item.identity} name={item.name} className="size-6" />
          </span>
          <div className="min-w-0 flex-1">
            <h2 className="truncate text-xl font-semibold">{item.name}</h2>
            <Pill tone={STATE_TONE[status.state]}>{STATE_LABEL[status.state]}</Pill>
            {status.low && status.state !== 'low' && (
              <Pill tone="missing" className="ms-1.5">
                قرب يخلص
              </Pill>
            )}
          </div>
        </div>

        <dl className="grid grid-cols-2 gap-2.5">
          <div className="rounded-xl bg-surface-2/80 px-3 py-2.5">
            <dt className="text-xs text-muted">الكمية</dt>
            <dd className="font-semibold tabular">{displayQuantity(item)}</dd>
            {eggs !== null && (
              <dd className="text-[11px] text-muted tabular">
                {formatQuantity(item.quantity, item.unit)}
              </dd>
            )}
          </div>
          <div className="rounded-xl bg-surface-2/80 px-3 py-2.5">
            <dt className="text-xs text-muted">الصلاحية</dt>
            <dd className="font-semibold">
              {status.days === null ? 'مش مكتوبة' : formatExpiry(status.days)}
            </dd>
          </div>
        </dl>

        {mode === 'idle' && (
          <div className="grid grid-cols-2 gap-2">
            <Button size="sm" onClick={() => setMode('use')}>
              <Minus aria-hidden />
              استخدمت منه
            </Button>
            <Button size="sm" variant="secondary" onClick={() => setMode('set')}>
              <PencilLine aria-hidden />
              عدّل الكمية
            </Button>
            <Link
              to={`/recipes?mode=ingredients&i=${encodeURIComponent(item.name)}`}
              className="inline-flex h-9 items-center justify-center gap-1.5 rounded-[10px] border border-line text-[13px] font-semibold hover:bg-surface-2/70"
            >
              <ChefHat className="size-4" aria-hidden />
              وصفة بيه
            </Link>
            <Button size="sm" variant="danger-ghost" onClick={() => setMode('discard')}>
              <Trash2 aria-hidden />
              ارميه
            </Button>
          </div>
        )}

        {mode === 'use' && (
          <QuantityForm
            title="استخدمت قد إيه؟"
            submitLabel="خصم من المطبخ"
            units={units}
            defaultUnit={defaultUnit}
            pending={use.isPending}
            error={pantryErrorMessage(use.error)}
            onCancel={() => {
              use.reset()
              setMode('idle')
            }}
            onSubmit={(quantity, unit) =>
              use.mutate(
                { name: item.name, quantity, unit },
                { onSuccess: () => finish(`خصمنا من ${item.name}.`) },
              )
            }
          />
        )}

        {mode === 'set' && (
          <QuantityForm
            title="الكمية اللي عندك دلوقتي بالظبط"
            submitLabel="حفظ"
            units={units}
            defaultUnit={defaultUnit}
            allowZero
            pending={set.isPending}
            error={pantryErrorMessage(set.error)}
            onCancel={() => {
              set.reset()
              setMode('idle')
            }}
            onSubmit={(quantity, unit) =>
              set.mutate(
                { name: item.name, quantity, unit },
                { onSuccess: () => finish(`حدّثنا كمية ${item.name}.`) },
              )
            }
          />
        )}

        {mode === 'discard' && (
          <div
            role="alertdialog"
            aria-label="تأكيد الرمي"
            className="flex flex-col gap-2.5 rounded-2xl border border-warn/45 bg-warn/10 p-3"
          >
            <p className="flex gap-2 text-sm font-medium">
              <TriangleAlert className="mt-0.5 size-4 shrink-0 text-warn-ink" aria-hidden />
              هترمي كل ال{item.name} ({displayQuantity(item)})؟
            </p>
            {discard.isError && (
              <p className="text-[12.5px] text-bad-ink">{pantryErrorMessage(discard.error)}</p>
            )}
            <div className="flex gap-2">
              <Button
                size="sm"
                variant="danger"
                className="flex-1"
                loading={discard.isPending}
                onClick={() => {
                  // The item leaves the fridge at once (optimistic), which unmounts this card,
                  // and mutate() callbacks don't run after unmount: use the promise instead.
                  discard
                    .mutateAsync(item)
                    .then(() => onDone(`رمينا ال${item.name}.`))
                    .catch((error: unknown) => onDone(pantryErrorMessage(error) ?? ''))
                }}
              >
                أيوه، ارميه
              </Button>
              <Button size="sm" variant="ghost" onClick={() => setMode('idle')}>
                لأ
              </Button>
            </div>
          </div>
        )}
      </Card.Body>
    </Card>
  )
}
