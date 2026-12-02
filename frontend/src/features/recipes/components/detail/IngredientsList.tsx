import { ShoppingBasket } from 'lucide-react'
import { Card } from '@/components/ui'
import { formatEgp } from '@/lib/format'
import type { RecipeDetailIngredient } from '@/types/api'

/** Ingredients with their amount and price line by line. */
export function IngredientsList({ ingredients }: { ingredients: RecipeDetailIngredient[] }) {
  return (
    <Card>
      <Card.Header>
        <Card.Title>
          <ShoppingBasket aria-hidden />
          المكونات
        </Card.Title>
        <span className="text-xs text-muted tabular">{ingredients.length} مكوّن</span>
      </Card.Header>
      <ul className="divide-y divide-line/70">
        {ingredients.map((ing, i) => (
          <li key={`${ing.name}-${i}`} className="flex items-center gap-3 px-5 py-3">
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="font-semibold">{ing.name}</span>
              {ing.amount && <span className="text-[13px] text-muted">{ing.amount}</span>}
            </span>
            <span
              className={
                ing.cost_egp == null ? 'text-xs text-muted' : 'text-sm font-semibold tabular'
              }
            >
              {ing.cost_egp == null ? 'مش متسعّر' : formatEgp(ing.cost_egp)}
            </span>
          </li>
        ))}
      </ul>
    </Card>
  )
}
