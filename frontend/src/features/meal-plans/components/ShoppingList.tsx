import type { ReactNode } from 'react'
import { Info, ShoppingBasket } from 'lucide-react'
import { Card } from '@/components/ui'
import { cn } from '@/lib/cn'
import { formatEgp, formatQuantity } from '@/lib/format'
import type { ShoppingItem, ShoppingList as ShoppingListData } from '@/types/api'
import { CATEGORY_ORDER, SHOPPING_CATEGORY } from '../labels'

const keyOf = (i: ShoppingItem) => `${i.identity}|${i.unit ?? ''}`

/** One list for the whole plan, grouped by aisle. Tick items off while shopping (kept locally). */
export function ShoppingList({
  list,
  bought,
  onToggle,
}: {
  list: ShoppingListData
  bought: string[]
  onToggle: (key: string) => void
}) {
  const toBuy = list.items.filter((i) => i.to_buy == null || i.to_buy > 0)
  const groups = CATEGORY_ORDER.map((cat) => ({
    cat,
    items: toBuy.filter((i) => (SHOPPING_CATEGORY[i.category] ? i.category : 'other') === cat),
  })).filter((g) => g.items.length)
  const done = toBuy.filter((i) => bought.includes(keyOf(i))).length

  return (
    // on wide screens it stays next to the plan and scrolls on its own
    <Card className="xl:sticky xl:top-24 xl:flex xl:max-h-[calc(100dvh-7.5rem)] xl:flex-col xl:self-start">
      <Card.Header>
        <Card.Title>
          <ShoppingBasket aria-hidden />
          قايمة المشتريات
        </Card.Title>
        <span className="text-xs text-muted tabular">
          {done} من {toBuy.length}
        </span>
      </Card.Header>
      <Card.Body className="xl:min-h-0 xl:overflow-y-auto">
        <div className="flex items-end justify-between gap-2">
          <span className="text-xs font-semibold text-muted">
            {list.total_complete ? 'التكلفة التقريبية' : 'التكلفة، على الأقل'}
          </span>
          <span className="font-display text-xl font-semibold tabular">
            {formatEgp(list.low_egp, list.high_egp)}
          </span>
        </div>
        {toBuy.length === 0 && <p className="text-sm text-muted">كل اللي محتاجه موجود في مطبخك.</p>}
        {groups.map(({ cat, items }) => (
          <section key={cat} aria-label={SHOPPING_CATEGORY[cat]}>
            <h3 className="mb-1.5 text-xs font-semibold text-muted">{SHOPPING_CATEGORY[cat]}</h3>
            <ul className="flex flex-col">
              {items.map((item) => {
                const key = keyOf(item)
                const checked = bought.includes(key)
                return (
                  <li key={key}>
                    <label className="flex cursor-pointer items-center gap-2.5 rounded-xl px-2 py-1.5 hover:bg-surface-2/60">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => onToggle(key)}
                        className="size-4 shrink-0 accent-[var(--mk-tertiary)]"
                      />
                      <span
                        className={cn(
                          'min-w-0 flex-1 text-sm',
                          checked && 'text-muted line-through',
                        )}
                      >
                        {item.name}
                        {item.to_buy != null && item.unit && (
                          <span className="ms-1.5 text-xs text-muted tabular">
                            {formatQuantity(item.to_buy, item.unit)}
                          </span>
                        )}
                        {item.in_pantry > 0 && (
                          <span className="ms-1.5 text-xs text-tertiary-ink">(فيه شوية عندك)</span>
                        )}
                      </span>
                      <span className="text-xs tabular">
                        {item.est_cost_egp == null
                          ? '—'
                          : item.est_cost_egp < 0.5
                            ? 'أقل من 1 ج.م'
                            : formatEgp(item.est_cost_egp)}
                      </span>
                    </label>
                  </li>
                )
              })}
            </ul>
          </section>
        ))}
        {(list.unpriced.length > 0 || list.unknown_quantities.length > 0 || list.stale_prices) && (
          <ul className="flex flex-col gap-1.5 text-xs text-muted">
            {list.unpriced.length > 0 && <Note>مفيش سعر لـ: {list.unpriced.join('، ')}</Note>}
            {list.unknown_quantities.length > 0 && (
              <Note>كمية مش معروفة لـ: {list.unknown_quantities.join('، ')}</Note>
            )}
            {list.stale_prices && <Note>بعض الأسعار من أكتر من شهر، فممكن تكون اتغيرت.</Note>}
          </ul>
        )}
      </Card.Body>
    </Card>
  )
}

function Note({ children }: { children: ReactNode }) {
  return (
    <li className="flex gap-1.5">
      <Info className="mt-0.5 size-3.5 shrink-0" aria-hidden />
      <span>{children}</span>
    </li>
  )
}
