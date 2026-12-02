import { cn } from '@/lib/cn'
import type { RecipeByNameParams } from '@/types/api'
import { useRecipesByName } from '../api/queries'
import { Notice } from './Notice'
import { RecipeGrid, RecipeGridSkeleton, ResultError, ResultMessage } from './ResultStates'

/** Results of GET /recipes/by-name, explaining when no Egyptian recipe or allergies hid some. */
export function NameResults({ params }: { params: RecipeByNameParams | null }) {
  const search = useRecipesByName(params)

  if (!params) {
    return (
      <ResultMessage icon="idle" title="عايز تعمل إيه؟">
        اكتب اسم الأكلة، وهنجيبلك الوصفة المصرية بالمكونات والكميات والتكلفة بالجنيه.
      </ResultMessage>
    )
  }
  if (search.isPending) return <RecipeGridSkeleton />
  if (search.isError)
    return <ResultError error={search.error} onRetry={() => void search.refetch()} />

  const { recipes, blocked_by_allergy: blocked, note } = search.data

  return (
    <section
      aria-live="polite"
      className={cn('flex flex-col gap-4 transition', search.isPlaceholderData && 'opacity-60')}
    >
      {blocked.length > 0 && (
        <Notice tone="warn">
          خبّينا <span className="tabular">{blocked.length}</span> وصفة فيها حاجة من حساسياتك
          المحفوظة: <b>{blocked.join('، ')}</b>.
        </Notice>
      )}
      {note === 'no_egyptian_recipe' && recipes.length > 0 && (
        <Notice>مفيش وصفة مصرية بالاسم ده عندنا، فدي أقرب وصفات عالمية ليه.</Notice>
      )}
      {note === 'no_dish_name' && (
        <Notice>مش واضح اسم الأكلة. جرّب تكتب اسمها بس، مثلاً: «كشري».</Notice>
      )}
      {recipes.length === 0 ? (
        <ResultMessage icon="empty" title="ملقيناش الأكلة دي">
          {blocked.length
            ? 'الوصفات اللي لقيناها فيها حاجة من حساسياتك.'
            : 'جرّب اسم تاني، أو دوّر بالمكونات اللي عندك.'}
        </ResultMessage>
      ) : (
        <RecipeGrid recipes={recipes} matchIngredients={false} />
      )}
    </section>
  )
}
