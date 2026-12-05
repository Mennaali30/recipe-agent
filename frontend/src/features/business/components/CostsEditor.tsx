import { Plus, Trash2 } from 'lucide-react'
import { Button, IconButton, Input } from '@/components/ui'
import type { BusinessDraft, Expense } from '../businessStore'

const num = (v: string) => {
  const n = Number(v.replace(',', '.'))
  return Number.isFinite(n) ? n : 0
}
let seq = 0
const newExpense = (): Expense => ({
  id: `e${Date.now()}-${(seq += 1)}`,
  name: '',
  amount: 0,
  basis: 'per_meal',
})

/** Target margin, fixed costs (rent, equipment) and extra expenses (packaging per meal, gas once...). */
export function CostsEditor({
  draft,
  onChange,
}: {
  draft: BusinessDraft
  onChange: (patch: Partial<BusinessDraft>) => void
}) {
  const setExpense = (id: string, patch: Partial<Expense>) =>
    onChange({ expenses: draft.expenses.map((e) => (e.id === id ? { ...e, ...patch } : e)) })

  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          label="هامش الربح المطلوب (%)"
          inputMode="decimal"
          dir="ltr"
          value={draft.targetMargin ?? ''}
          onChange={(e) =>
            onChange({
              targetMargin: e.target.value === '' ? null : Math.min(99, num(e.target.value)),
            })
          }
          hint="بنحسب منه أقل سعر يحققه لكل طبق."
        />
        <Input
          label="مصاريف ثابتة (ج.م)"
          inputMode="decimal"
          dir="ltr"
          value={draft.fixedCosts || ''}
          onChange={(e) => onChange({ fixedCosts: num(e.target.value) })}
          hint="إيجار، معدات… لحساب نقطة التعادل."
        />
      </div>

      <fieldset className="flex flex-col gap-2">
        <legend className="mb-1 text-[13px] font-semibold">مصاريف إضافية</legend>
        {draft.expenses.map((e) => (
          <div
            key={e.id}
            className="grid grid-cols-[minmax(0,1fr)_6rem_auto] items-center gap-2 sm:grid-cols-[minmax(0,1fr)_7rem_9rem_auto]"
          >
            <input
              aria-label="اسم المصروف"
              value={e.name}
              onChange={(ev) => setExpense(e.id, { name: ev.target.value })}
              placeholder="مثلاً: علب، غاز"
              className="h-10 min-w-0 rounded-field border-[1.5px] border-line bg-surface px-3 text-sm text-fg outline-none focus:border-primary"
            />
            <input
              aria-label="المبلغ بالجنيه"
              inputMode="decimal"
              dir="ltr"
              value={e.amount || ''}
              onChange={(ev) => setExpense(e.id, { amount: num(ev.target.value) })}
              placeholder="ج.م"
              className="h-10 min-w-0 rounded-field border-[1.5px] border-line bg-surface px-3 text-sm text-fg tabular outline-none focus:border-primary"
            />
            <select
              aria-label="بيتحسب إزاي"
              value={e.basis}
              onChange={(ev) => setExpense(e.id, { basis: ev.target.value as Expense['basis'] })}
              className="col-span-2 h-10 rounded-field border-[1.5px] border-line bg-surface px-2 text-sm text-fg outline-none focus:border-primary sm:col-span-1"
            >
              <option value="per_meal">لكل وجبة</option>
              <option value="fixed">مرة واحدة</option>
            </select>
            <IconButton
              size="sm"
              label="شيل المصروف"
              onClick={() => onChange({ expenses: draft.expenses.filter((x) => x.id !== e.id) })}
            >
              <Trash2 />
            </IconButton>
          </div>
        ))}
        <Button
          size="sm"
          variant="ghost"
          className="self-start"
          onClick={() => onChange({ expenses: [...draft.expenses, newExpense()] })}
        >
          <Plus aria-hidden />
          ضيف مصروف
        </Button>
      </fieldset>

      <label className="flex items-center gap-2.5 text-sm">
        <input
          type="checkbox"
          checked={draft.usePantry}
          onChange={(e) => onChange({ usePantry: e.target.checked })}
          className="size-4 accent-[var(--mk-primary)]"
        />
        اعملي قايمة مشتريات للمنيو، بعد خصم اللي في مطبخي
      </label>
    </div>
  )
}
