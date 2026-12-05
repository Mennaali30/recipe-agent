import { useId, useState } from 'react'
import { Plus, ShieldCheck, ShieldQuestion, X } from 'lucide-react'
import { Button, Card } from '@/components/ui'
import { errorMessage } from '@/lib/api'
import { allergenLabel } from '../allergens'
import { useProfileActions } from '../hooks/useProfileActions'

/** The allergen families the backend filters by (milk also removes cheese, butter, cream...). */
const COMMON = [
  'milk',
  'egg',
  'peanut',
  'nut',
  'wheat',
  'gluten',
  'soy',
  'fish',
  'shellfish',
  'sesame',
] as const

/**
 * Saved allergies: applied by the server to every recipe search, meal plan and chat answer.
 * Remove one, add a common family with one tap, or type any ingredient.
 */
export function AllergiesEditor({
  userId,
  allergies,
}: {
  userId: string
  allergies: string[] | null
}) {
  const id = useId()
  const [custom, setCustom] = useState('')
  const { addAllergies, removeAllergy } = useProfileActions(userId)
  const busy = addAllergies.isPending || removeAllergy.isPending
  const error = addAllergies.error ?? removeAllergy.error
  const current = allergies ?? []
  const add = (items: string[]) => {
    const fresh = items.map((i) => i.trim().toLowerCase()).filter((i) => i && !current.includes(i))
    if (fresh.length) addAllergies.mutate(fresh)
  }

  return (
    <Card>
      <Card.Header>
        <Card.Title>
          <ShieldCheck aria-hidden />
          الحساسيات
        </Card.Title>
      </Card.Header>
      <Card.Body>
        {allergies === null ? (
          <p className="flex items-center gap-2 text-sm text-warn-ink" role="alert">
            <ShieldQuestion className="size-5" aria-hidden />
            مقدرناش نقرا الحساسيات المحفوظة دلوقتي.
          </p>
        ) : current.length ? (
          <ul className="flex flex-wrap gap-2" aria-label="الحساسيات المحفوظة">
            {current.map((a) => (
              <li
                key={a}
                className="inline-flex items-center gap-1 rounded-full bg-ok/15 py-1 ps-3 pe-1 text-[13px] font-semibold text-ok-ink"
              >
                {allergenLabel(a)}
                <button
                  type="button"
                  disabled={busy}
                  aria-label={`شيل ${allergenLabel(a)}`}
                  onClick={() => removeAllergy.mutate({ remove: a, current })}
                  className="grid size-6 place-items-center rounded-full hover:bg-black/10 disabled:opacity-50"
                >
                  <X className="size-3.5" aria-hidden />
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-muted">مفيش حساسيات محفوظة.</p>
        )}

        <div className="flex flex-col gap-2">
          <span className="text-xs font-semibold text-muted">ضيف بسرعة</span>
          <div className="flex flex-wrap gap-1.5">
            {COMMON.filter((c) => !current.includes(c)).map((c) => (
              <button
                key={c}
                type="button"
                disabled={busy}
                onClick={() => add([c])}
                className="inline-flex items-center gap-1 rounded-full border border-dashed border-line px-2.5 py-1 text-[13px] transition hover:border-primary hover:text-primary-ink disabled:opacity-50"
              >
                <Plus className="size-3.5" aria-hidden />
                {allergenLabel(c)}
              </button>
            ))}
          </div>
        </div>

        <form
          className="flex gap-2"
          onSubmit={(e) => {
            e.preventDefault()
            add(custom.split(/[,،]/))
            setCustom('')
          }}
        >
          <label htmlFor={id} className="sr-only">
            حساسية تانية
          </label>
          <input
            id={id}
            value={custom}
            onChange={(e) => setCustom(e.target.value)}
            placeholder="حاجة تانية، مثلاً: فراولة"
            className="h-10 min-w-0 flex-1 rounded-field border-[1.5px] border-line bg-surface px-3 text-sm text-fg outline-none focus:border-primary"
          />
          <Button
            type="submit"
            size="sm"
            variant="secondary"
            disabled={!custom.trim()}
            loading={addAllergies.isPending}
          >
            ضيف
          </Button>
        </form>
        {Boolean(error) && <p className="text-[13px] text-bad-ink">{errorMessage(error)}</p>}
        <p className="text-xs leading-relaxed text-muted">
          بنستبعدها من كل الوصفات والخطط والشات. الفلترة بأسماء المكونات والخطوات بس، فراجع ملصقات
          المنتجات دايماً.
        </p>
      </Card.Body>
    </Card>
  )
}
