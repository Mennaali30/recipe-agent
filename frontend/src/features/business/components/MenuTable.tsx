import { Card, Pill } from '@/components/ui'
import { formatEgp } from '@/lib/format'
import type { MenuLine } from '@/types/api'

/** Per-dish numbers (also the chart's table view). Missing values are "—", never guessed. */
export function MenuTable({ menu, target }: { menu: MenuLine[]; target: number | null }) {
  return (
    <Card>
      <Card.Header>
        <Card.Title>الأطباق بالتفصيل</Card.Title>
      </Card.Header>
      {/* focusable so keyboard users can scroll it sideways on small screens */}
      <div role="region" aria-label="جدول الأطباق" tabIndex={0} className="overflow-x-auto">
        <table className="w-full min-w-[40rem] text-sm tabular">
          <thead className="bg-surface-2/70 text-xs text-muted">
            <tr>
              {['الطبق', 'الوجبات', 'تكلفة الوجبة', 'سعر البيع', 'الهامش', 'السعر المقترح'].map(
                (h) => (
                  <th key={h} scope="col" className="px-4 py-2.5 text-start font-semibold">
                    {h}
                  </th>
                ),
              )}
            </tr>
          </thead>
          <tbody className="divide-y divide-line/70">
            {menu.map((m) => {
              const low = target != null && m.margin_pct != null && m.margin_pct < target
              return (
                <tr key={`${m.recipe_id}-${m.recipe}`}>
                  <th scope="row" className="px-4 py-3 text-start font-semibold">
                    {m.recipe}
                    {!m.cost_complete && (
                      <Pill tone="warn" className="ms-2" title={m.unpriced.join('، ')}>
                        تكلفة ناقصة
                      </Pill>
                    )}
                  </th>
                  <td className="px-4 py-3">{m.meals}</td>
                  <td className="px-4 py-3">{formatEgp(m.cost_per_meal_egp)}</td>
                  <td className="px-4 py-3">
                    {m.selling_price_per_meal_egp == null
                      ? 'مش للبيع'
                      : formatEgp(m.selling_price_per_meal_egp)}
                  </td>
                  <td className="px-4 py-3">
                    {m.margin_pct == null ? (
                      '—'
                    ) : (
                      <Pill tone={low ? 'warn' : 'ok'}>{m.margin_pct.toFixed(1)}%</Pill>
                    )}
                  </td>
                  <td className="px-4 py-3">{formatEgp(m.suggested_price_egp)}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </Card>
  )
}
