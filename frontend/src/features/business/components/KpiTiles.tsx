import { Coins, Percent, Receipt, TrendingUp, Utensils } from 'lucide-react'
import { formatEgp } from '@/lib/format'
import type { BusinessPlan } from '@/types/api'

const pct = (v: number | null) => (v == null ? '—' : `${v.toFixed(1)}%`)

/** The menu's headline numbers. A null value (incomplete cost) shows "—" with the reason. */
export function KpiTiles({ plan }: { plan: BusinessPlan }) {
  const tiles = [
    {
      icon: Receipt,
      label: plan.cost_complete ? 'التكلفة الكلية' : 'التكلفة، على الأقل',
      value: formatEgp(plan.total_cost_egp),
    },
    {
      icon: Utensils,
      label: 'تكلفة الوجبة',
      value: formatEgp(plan.cost_per_meal_egp),
      sub: `${plan.meals} وجبة`,
    },
    {
      icon: Coins,
      label: 'الإيراد',
      value: formatEgp(plan.revenue_egp),
      sub: `${plan.priced_meals} وجبة متسعّرة`,
    },
    { icon: TrendingUp, label: 'الربح', value: formatEgp(plan.gross_profit_egp) },
    {
      icon: Percent,
      label: 'هامش الربح',
      value: pct(plan.margin_pct),
      sub: plan.target_margin_pct != null ? `الهدف ${plan.target_margin_pct}%` : undefined,
    },
  ]
  return (
    <div className="flex flex-col gap-2">
      <dl className="grid grid-cols-2 gap-3 md:grid-cols-3 2xl:grid-cols-5">
        {tiles.map(({ icon: Icon, label, value, sub }) => (
          <div key={label} className="flex flex-col gap-1 rounded-2xl p-4 glass">
            <dt className="flex items-center gap-1.5 text-xs text-muted">
              <Icon className="size-4" aria-hidden />
              {label}
            </dt>
            <dd className="font-display text-2xl font-semibold tabular">{value}</dd>
            {sub && <dd className="text-xs text-muted">{sub}</dd>}
          </div>
        ))}
      </dl>
      {!plan.cost_complete && (
        <p className="text-xs text-warn-ink">
          الربح والهامش مش محسوبين لأن فيه مكونات ملهاش سعر، فالأرقام كانت هتطلع أعلى من الحقيقة.
        </p>
      )}
    </div>
  )
}
