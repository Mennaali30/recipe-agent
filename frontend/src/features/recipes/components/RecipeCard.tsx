import { Link } from 'react-router'
import { ArrowLeft, Clock3, Flame, Globe, MessageCircle, Users } from 'lucide-react'
import { Card, Pill } from '@/components/ui'
import type { RecipeSummary } from '@/types/api'
import { isEgyptianId } from '../api/recipesApi'
import { categoryLabel } from '../labels'
import { CoverageMeter } from './CoverageMeter'

const MAX_CHIPS = 6

/** Ingredient chips with "+N" when the list is long. */
function Chips({ items, tone }: { items: string[]; tone: 'have' | 'missing' | 'neutral' }) {
  const shown = items.slice(0, MAX_CHIPS)
  return (
    <div className="flex flex-wrap gap-1.5">
      {shown.map((i) => (
        <Pill
          key={i}
          tone={tone === 'neutral' ? 'subtle' : tone}
          // real ingredient names can be long: let them wrap inside the card
          className="max-w-full whitespace-normal"
        >
          {i}
        </Pill>
      ))}
      {items.length > MAX_CHIPS && <Pill tone="subtle">+{items.length - MAX_CHIPS}</Pill>}
    </div>
  )
}

/**
 * One search result. Egyptian recipes open their detail page (with prices);
 * international ones have no detail endpoint, so they offer to ask the chat instead.
 */
export function RecipeCard({
  recipe,
  matchIngredients = true,
}: {
  recipe: RecipeSummary
  /** false for a search by name: no "you have / missing", just the ingredients */
  matchIngredients?: boolean
}) {
  const egyptian = isEgyptianId(recipe.recipe_id)
  const calories = recipe.nutrition.calories

  return (
    <Card className="flex flex-col">
      <Card.Body className="flex-1 gap-3.5">
        <div className="flex flex-wrap items-center gap-2">
          {egyptian ? (
            <Pill tone="brand">مصري</Pill>
          ) : (
            <Pill>
              <Globe aria-hidden />
              عالمي
            </Pill>
          )}
          <Pill>{categoryLabel(recipe.category)}</Pill>
        </div>

        <div>
          <h3 className="text-xl font-semibold">{recipe.name}</h3>
          {recipe.name_en && recipe.name_en !== recipe.name && (
            <p dir="ltr" className="text-end text-xs text-muted">
              {recipe.name_en}
            </p>
          )}
        </div>

        <ul className="flex flex-wrap gap-x-4 gap-y-1 text-[13px] text-muted">
          {recipe.total_minutes != null && (
            <li className="flex items-center gap-1.5">
              <Clock3 className="size-4" aria-hidden />
              <span className="tabular">{recipe.total_minutes}</span> دقيقة
            </li>
          )}
          <li className="flex items-center gap-1.5">
            <Users className="size-4" aria-hidden />
            <span className="tabular">{recipe.servings}</span> أفراد
          </li>
          {calories != null && (
            <li className="flex items-center gap-1.5">
              <Flame className="size-4" aria-hidden />
              <span className="tabular">{Math.round(calories)}</span> سعرة للفرد
            </li>
          )}
        </ul>

        {matchIngredients && (
          <CoverageMeter have={recipe.have.length} missing={recipe.missing.length} />
        )}

        {recipe.cost_text && (
          <p className="rounded-xl bg-surface-2/80 px-3 py-2 text-[13px] leading-relaxed">
            {recipe.cost_text}
          </p>
        )}

        {matchIngredients ? (
          <>
            {recipe.have.length > 0 && (
              <div className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-muted">عندك</span>
                <Chips items={recipe.have} tone="have" />
              </div>
            )}
            {recipe.missing.length > 0 && (
              <div className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-muted">ناقصك</span>
                <Chips items={recipe.missing} tone="missing" />
              </div>
            )}
          </>
        ) : (
          <div className="flex flex-col gap-1.5">
            <span className="text-xs font-semibold text-muted">المكونات</span>
            <Chips items={[...recipe.have, ...recipe.missing]} tone="neutral" />
          </div>
        )}
      </Card.Body>

      <Card.Footer>
        {egyptian ? (
          <Link
            to={`/recipes/${encodeURIComponent(recipe.recipe_id as string)}`}
            className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-on-primary transition hover:brightness-105"
          >
            الوصفة والتكلفة
            <ArrowLeft className="size-4" aria-hidden />
          </Link>
        ) : (
          <Link
            to={`/chat?q=${encodeURIComponent(`عايز طريقة عمل ${recipe.name_en || recipe.name}`)}`}
            className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-xl border border-line px-4 text-sm font-semibold transition hover:bg-surface-2/70"
          >
            <MessageCircle className="size-4" aria-hidden />
            اسأل عنها في الشات
          </Link>
        )}
      </Card.Footer>
    </Card>
  )
}
