import { allergenLabel } from '@/features/profile'
import { cn } from '@/lib/cn'
import type { RecipeSearchParams } from '@/types/api'
import { useRecipeSearch } from '../api/queries'
import { Notice } from './Notice'
import { RecipeGrid, RecipeGridSkeleton, ResultError, ResultMessage } from './ResultStates'

/** Results of GET /recipes/search, with every state (idle, loading, error, empty, results). */
export function IngredientsResults({ params }: { params: RecipeSearchParams | null }) {
  const search = useRecipeSearch(params)

  if (!params) {
    return (
      <ResultMessage icon="idle" title="قولنا عندك إيه">
        اكتب المكونات اللي في مطبخك أو اختار من اللي عندك، وهنطلعلك وصفات تقدر تعملها، مرتّبة باللي
        بيستخدم أكتر حاجات عندك.
      </ResultMessage>
    )
  }
  if (search.isPending) return <RecipeGridSkeleton />
  if (search.isError)
    return <ResultError error={search.error} onRetry={() => void search.refetch()} />

  const {
    recipes,
    applied_exclusions: excluded,
    international_available: international,
  } = search.data

  return (
    <section
      aria-live="polite"
      className={cn('flex flex-col gap-4 transition', search.isPlaceholderData && 'opacity-60')}
    >
      {excluded.length > 0 && (
        <Notice tone="safe">
          استبعدنا أي وصفة فيها: <b>{excluded.map(allergenLabel).join('، ')}</b>. الفلترة بأسماء
          المكونات والخطوات بس، فراجع ملصقات المنتجات.
        </Notice>
      )}
      {!international && (
        <Notice tone="warn">
          البحث في الوصفات العالمية مش متاح دلوقتي، فدي نتايج الوصفات المصرية بس.
        </Notice>
      )}
      {recipes.length === 0 ? (
        <ResultMessage icon="empty" title="ملقيناش وصفات مناسبة">
          جرّب تضيف مكونات تانية، أو تشيل حد الوقت.
        </ResultMessage>
      ) : (
        <>
          <h2 className="text-lg font-semibold">
            لقينا <span className="tabular">{recipes.length}</span> وصفات
          </h2>
          <RecipeGrid recipes={recipes} />
        </>
      )}
    </section>
  )
}
