import { useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import { Calculator, Target } from 'lucide-react'
import { Button, Card, Input } from '@/components/ui'
import { errorMessage } from '@/lib/api'
import { formatEgp } from '@/lib/format'
import type { BreakEven } from '@/types/api'
import { businessApi } from '../api/businessApi'
import { translateNote } from '../notes'

function Result({ be }: { be: BreakEven }) {
  if (be.meals_needed == null)
    return <p className="text-sm text-warn-ink">{translateNote(be.note)}</p>
  return (
    <div className="flex items-end justify-between gap-3">
      <div>
        <p className="text-xs text-muted">لازم تبيع</p>
        <p className="font-display text-3xl font-bold tabular">
          {be.meals_needed} <span className="font-sans text-sm font-medium text-muted">وجبة</span>
        </p>
      </div>
      <p className="text-end text-xs text-muted">
        كل وجبة بتغطي <b className="text-fg tabular">{formatEgp(be.contribution_per_meal_egp)}</b>
        <br />
        من {formatEgp(be.fixed_costs_egp)} مصاريف ثابتة
      </p>
    </div>
  )
}

const num = (v: string) => Number(v.replace(',', '.'))

/** Break-even of the menu (from the plan), and a what-if calculator (POST /business/break-even). */
export function BreakEvenCard({
  planBreakEven,
  fixedCosts,
  costPerMeal,
}: {
  planBreakEven: BreakEven | null
  fixedCosts: number
  costPerMeal: number | null
}) {
  const [fixed, setFixed] = useState(fixedCosts ? String(fixedCosts) : '')
  const [price, setPrice] = useState('')
  const [cost, setCost] = useState(costPerMeal != null ? costPerMeal.toFixed(2) : '')
  const whatIf = useMutation({ mutationFn: businessApi.breakEven })
  const valid = [fixed, price, cost].every((v) => v !== '' && num(v) >= 0)

  return (
    <Card>
      <Card.Header>
        <Card.Title>
          <Target aria-hidden />
          نقطة التعادل
        </Card.Title>
      </Card.Header>
      <Card.Body>
        {planBreakEven ? (
          <Result be={planBreakEven} />
        ) : (
          <p className="text-sm text-muted">
            ضيف مصاريف ثابتة واحسب المنيو عشان نعرف تبيع كام وجبة تغطيها.
          </p>
        )}

        <form
          className="flex flex-col gap-3 rounded-2xl bg-surface-2/70 p-3"
          onSubmit={(e) => {
            e.preventDefault()
            if (valid)
              whatIf.mutate({
                fixed_costs_egp: num(fixed),
                selling_price_per_meal: num(price),
                cost_per_meal_egp: num(cost),
              })
          }}
        >
          <p className="flex items-center gap-1.5 text-[13px] font-semibold">
            <Calculator className="size-4" aria-hidden />
            جرّب أرقام تانية
          </p>
          <div className="grid gap-3 sm:grid-cols-3">
            <Input
              label="مصاريف ثابتة"
              inputMode="decimal"
              dir="ltr"
              value={fixed}
              onChange={(e) => setFixed(e.target.value)}
            />
            <Input
              label="سعر الوجبة"
              inputMode="decimal"
              dir="ltr"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
            />
            <Input
              label="تكلفة الوجبة"
              inputMode="decimal"
              dir="ltr"
              value={cost}
              onChange={(e) => setCost(e.target.value)}
            />
          </div>
          <Button
            type="submit"
            size="sm"
            variant="secondary"
            disabled={!valid}
            loading={whatIf.isPending}
            className="self-start"
          >
            احسب
          </Button>
          {whatIf.isError && (
            <p className="text-[13px] text-bad-ink">{errorMessage(whatIf.error)}</p>
          )}
          {whatIf.data && <Result be={whatIf.data} />}
        </form>
      </Card.Body>
    </Card>
  )
}
