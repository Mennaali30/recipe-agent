import { Card } from '@/components/ui'
import { formatEgp } from '@/lib/format'
import type { MenuLine } from '@/types/api'

const SERIES = [
  { key: 'revenue', label: 'الإيراد', color: 'var(--mk-chart-revenue)' },
  { key: 'cost', label: 'التكلفة', color: 'var(--mk-chart-cost)' },
] as const

/**
 * Revenue vs cost per dish: horizontal grouped bars (dish names read in full in Arabic).
 * Built per the dataviz skill: validated colours, one shared scale from 0, 2px gap between the
 * pair, 4px rounded ends away from the baseline, legend + per-row hover / focus tooltip, and the
 * menu table below is the table view.
 */
export function RevenueCostChart({ menu }: { menu: MenuLine[] }) {
  const max = Math.max(1, ...menu.flatMap((m) => [m.revenue_egp ?? 0, m.cost_egp ?? 0]))
  const width = (v: number | null) => `${((v ?? 0) / max) * 100}%`

  return (
    <Card>
      <Card.Header>
        <Card.Title>الإيراد والتكلفة لكل طبق</Card.Title>
        <ul className="flex gap-4 text-xs text-muted" aria-label="المفتاح">
          {SERIES.map((s) => (
            <li key={s.key} className="flex items-center gap-1.5">
              <span
                aria-hidden
                className="size-2.5 rounded-[3px]"
                style={{ background: s.color }}
              />
              {s.label}
            </li>
          ))}
        </ul>
      </Card.Header>
      <Card.Body className="gap-5">
        {menu.map((m) => {
          const summary = `${m.recipe}: الإيراد ${m.revenue_egp == null ? 'مش للبيع' : formatEgp(m.revenue_egp)}، التكلفة ${formatEgp(m.cost_egp)}`
          return (
            <div
              key={`${m.recipe_id}-${m.recipe}`}
              tabIndex={0}
              aria-label={summary}
              className="group relative flex flex-col gap-1.5 rounded-lg outline-offset-4"
            >
              <span className="text-sm font-semibold">{m.recipe}</span>
              <div className="flex flex-col gap-0.5" aria-hidden>
                {m.revenue_egp == null ? (
                  <span className="h-3.5 text-[11px] text-muted">مش للبيع</span>
                ) : (
                  <span
                    className="h-3.5 rounded-e-[4px]"
                    style={{ width: width(m.revenue_egp), background: SERIES[0].color }}
                  />
                )}
                <span
                  className="h-3.5 rounded-e-[4px]"
                  style={{ width: width(m.cost_egp), background: SERIES[1].color }}
                />
              </div>
              {/* tooltip on hover / keyboard focus */}
              <span
                role="tooltip"
                className="pointer-events-none absolute end-0 -top-2 z-10 hidden rounded-xl border border-line bg-surface px-3 py-2 text-xs shadow-soft group-hover:block group-focus-visible:block"
              >
                <span className="block font-semibold text-fg">{m.recipe}</span>
                <span className="block text-muted tabular">
                  الإيراد: {m.revenue_egp == null ? '—' : formatEgp(m.revenue_egp)}
                </span>
                <span className="block text-muted tabular">التكلفة: {formatEgp(m.cost_egp)}</span>
              </span>
            </div>
          )
        })}
        <div
          aria-hidden
          className="flex justify-between border-t border-line/70 pt-1.5 text-[11px] text-muted tabular"
        >
          <span>0</span>
          <span>{formatEgp(max)}</span>
        </div>
      </Card.Body>
    </Card>
  )
}
