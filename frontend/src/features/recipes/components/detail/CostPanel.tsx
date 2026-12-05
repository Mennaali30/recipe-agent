import { Info, Wallet } from 'lucide-react'
import { Card, Pill } from '@/components/ui'
import { formatEgp } from '@/lib/format'
import type { RecipeDetailCost } from '@/types/api'
import { priceLabelText } from '../../labels'

/**
 * Recipe cost as the backend gives it: a range with its label (market / approx / rough).
 * A partial cost (coverage < 1) is shown as "at least" with what is not priced, never as a full cost.
 */
export function CostPanel({ cost, servings }: { cost: RecipeDetailCost; servings: number }) {
  const partial = (cost.coverage ?? 0) < 1
  const pct = Math.round((cost.coverage ?? 0) * 100)
  const hasRange = cost.low_egp != null
  const perServingLow = hasRange && servings ? (cost.low_egp ?? 0) / servings : null
  const perServingHigh = hasRange && servings ? (cost.high_egp ?? 0) / servings : null

  return (
    <Card>
      <Card.Header>
        <Card.Title>
          <Wallet aria-hidden />
          التكلفة
        </Card.Title>
        <Pill tone={cost.price_label === 'market' ? 'ok' : 'warn'}>
          {priceLabelText(cost.price_label)}
        </Pill>
      </Card.Header>
      <Card.Body>
        {cost.total_egp == null && !hasRange ? (
          <p className="text-muted">التكلفة مش متاحة للوصفة دي.</p>
        ) : (
          <>
            <div>
              <p className="text-xs font-semibold text-muted">
                {partial ? 'الوصفة كلها، على الأقل' : 'الوصفة كلها'}
              </p>
              <p className="font-display text-3xl font-bold tabular">
                {hasRange ? formatEgp(cost.low_egp, cost.high_egp) : formatEgp(cost.total_egp)}
              </p>
            </div>
            {perServingLow != null && (
              <p className="rounded-xl bg-surface-2/80 px-3 py-2 text-sm">
                نصيب الفرد: <b className="tabular">{formatEgp(perServingLow, perServingHigh)}</b>
                <span className="text-muted"> ({servings} أفراد)</span>
              </p>
            )}
            <div className="flex flex-col gap-1.5">
              <div className="flex justify-between text-xs text-muted">
                <span>المكونات المتسعّرة</span>
                <span className="tabular">{pct}%</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-surface-2">
                <div className="h-full rounded-full bg-tertiary" style={{ width: `${pct}%` }} />
              </div>
            </div>
            {partial && cost.unpriced.length > 0 && (
              <p className="flex gap-2 text-[13px] text-warn-ink">
                <Info className="mt-0.5 size-4 shrink-0" aria-hidden />
                <span>
                  التكلفة الحقيقية أعلى: مفيش سعر لـ <b>{cost.unpriced.join('، ')}</b>.
                </span>
              </p>
            )}
            <p className="text-xs leading-relaxed text-muted">
              الأسعار من مصادر السوق ومتوسطات تقريبية، والتكلفة الحقيقية بتختلف حسب المكان والوقت.
            </p>
          </>
        )}
      </Card.Body>
    </Card>
  )
}
