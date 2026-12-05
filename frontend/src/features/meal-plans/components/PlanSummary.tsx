import { Info, Lightbulb, Repeat, ShieldCheck, Wallet } from 'lucide-react'
import { Card, Pill } from '@/components/ui'
import { allergenLabel } from '@/features/profile'
import { formatEgp } from '@/lib/format'
import type { MealPlanOut } from '@/types/api'
import { BUDGET_STATUS } from '../labels'

/**
 * Total as a range, the budget meter (low end solid, high end striped, a line at the budget),
 * and every note the backend gives: partial prices, repeats, allergies applied, suggestions.
 */
export function PlanSummary({ plan }: { plan: MealPlanOut }) {
  const status = plan.budget_status ? BUDGET_STATUS[plan.budget_status] : null
  const low = plan.total_low_egp ?? 0
  const high = plan.total_high_egp ?? low
  const scale = Math.max(high, plan.budget_egp ?? 0) * 1.08 || 1
  const pct = (v: number) => `${Math.min(100, (v / scale) * 100)}%`

  return (
    <Card>
      <Card.Header>
        <Card.Title>
          <Wallet aria-hidden />
          التكلفة
        </Card.Title>
        {status && <Pill tone={status.tone}>{status.label}</Pill>}
      </Card.Header>
      <Card.Body>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-semibold text-muted">
              {plan.partial_cost ? 'إجمالي الخطة، على الأقل' : 'إجمالي الخطة'}
            </p>
            <p className="font-display text-3xl font-bold tabular">
              {formatEgp(plan.total_low_egp, plan.total_high_egp)}
            </p>
          </div>
          {plan.budget_egp != null && (
            <div className="text-end">
              <p className="text-xs font-semibold text-muted">ميزانيتك</p>
              <p className="font-display text-2xl font-semibold tabular">
                {formatEgp(plan.budget_egp)}
              </p>
            </div>
          )}
        </div>

        {plan.budget_egp != null && (
          <div
            className="relative h-3 rounded-full bg-surface-2"
            role="img"
            aria-label={`الإجمالي من ${Math.round(low)} لـ ${Math.round(high)} جنيه، والميزانية ${plan.budget_egp}`}
          >
            <span
              className="absolute inset-y-0 start-0 rounded-full bg-[repeating-linear-gradient(-45deg,color-mix(in_oklab,var(--mk-warn)_55%,transparent)_0_6px,color-mix(in_oklab,var(--mk-warn)_25%,transparent)_6px_12px)]"
              style={{ width: pct(high) }}
            />
            <span
              className="absolute inset-y-0 start-0 rounded-full bg-tertiary"
              style={{ width: pct(low) }}
            />
            <span
              className="absolute -inset-y-1 w-0.5 rounded bg-fg"
              style={{ insetInlineStart: pct(plan.budget_egp) }}
            />
          </div>
        )}
        {status && <p className="text-[13px] text-muted">{status.hint}</p>}

        <ul className="flex flex-col gap-2 text-[13px]">
          {plan.partial_cost && (
            <li className="flex gap-2 text-warn-ink">
              <Info className="mt-0.5 size-4 shrink-0" aria-hidden />
              <span>
                بعض الوصفات أسعارها ناقصة، فالتكلفة الحقيقية أعلى:{' '}
                <b>{plan.partial_cost_recipes.join('، ')}</b>.
              </span>
            </li>
          )}
          {plan.repeats > 0 && (
            <li className="flex gap-2">
              <Repeat className="mt-0.5 size-4 shrink-0 text-muted" aria-hidden />
              <span>فيه {plan.repeats} وجبة متكررة لأن الوصفات اللي تناسب شروطك قليلة.</span>
            </li>
          )}
          {plan.applied_exclusions.length > 0 && (
            <li className="flex gap-2">
              <ShieldCheck className="mt-0.5 size-4 shrink-0 text-ok-ink" aria-hidden />
              <span>استبعدنا: {plan.applied_exclusions.map(allergenLabel).join('، ')}.</span>
            </li>
          )}
          {plan.suggestions.map((s, i) => (
            <li key={`${s.code}-${i}`} className="flex gap-2 rounded-xl bg-primary/10 p-2.5">
              <Lightbulb className="mt-0.5 size-4 shrink-0 text-primary-ink" aria-hidden />
              <span>{s.message_ar}</span>
            </li>
          ))}
        </ul>
      </Card.Body>
    </Card>
  )
}
