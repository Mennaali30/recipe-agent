import { Link, useParams } from 'react-router'
import { ShieldAlert, SearchX } from 'lucide-react'
import { Card, PizzaLoader } from '@/components/ui'
import { isApiError } from '@/lib/api'
import { useRecipeDetail } from '../api/queries'
import { isEgyptianId } from '../api/recipesApi'
import { CostPanel } from '../components/detail/CostPanel'
import { IngredientsList } from '../components/detail/IngredientsList'
import { NutritionPanel } from '../components/detail/NutritionPanel'
import { RecipeHero } from '../components/detail/RecipeHero'
import { StepsList } from '../components/detail/StepsList'
import { ResultError } from '../components/ResultStates'

function Blocked({ allergy }: { allergy: boolean }) {
  const Icon = allergy ? ShieldAlert : SearchX
  return (
    <Card className="mx-auto w-full max-w-lg">
      <Card.Body className="items-center py-10 text-center">
        <span className="grid size-14 place-items-center rounded-2xl bg-warn/14 text-warn-ink">
          <Icon className="size-7" aria-hidden />
        </span>
        <h1 className="text-xl font-semibold">
          {allergy ? 'الوصفة دي فيها حاجة من حساسياتك' : 'الوصفة دي مش موجودة'}
        </h1>
        <p className="text-sm text-muted">
          {allergy
            ? 'عشان سلامتك مش بنعرض الوصفات اللي فيها حاجة من الحساسيات المحفوظة.'
            : 'يمكن اللينك غلط، أو الوصفة اتشالت.'}
        </p>
        <Link to="/recipes" className="font-semibold text-primary-ink hover:underline">
          دوّر على وصفة تانية
        </Link>
      </Card.Body>
    </Card>
  )
}

/** /recipes/:recipeId — an Egyptian recipe with amounts, prices, steps and nutrition. */
export function RecipeDetailPage() {
  const { recipeId = '' } = useParams()
  const valid = isEgyptianId(recipeId)
  const detail = useRecipeDetail(valid ? recipeId : undefined)

  if (!valid) return <Blocked allergy={false} />
  if (detail.isPending) {
    return (
      <div className="grid min-h-[60vh] place-items-center">
        <PizzaLoader size={130} withPlate label="بنجهز الوصفة" />
      </div>
    )
  }
  if (detail.isError) {
    if (isApiError(detail.error) && detail.error.status === 409) return <Blocked allergy />
    if (isApiError(detail.error) && detail.error.status === 404) return <Blocked allergy={false} />
    return <ResultError error={detail.error} onRetry={() => void detail.refetch()} />
  }

  const recipe = detail.data
  return (
    <div className="flex flex-col gap-5">
      <title>{`${recipe.name} · مطبخك`}</title>
      <RecipeHero recipe={recipe} />
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <div className="flex flex-col gap-5">
          <StepsList steps={recipe.steps} />
        </div>
        <div className="flex flex-col gap-5">
          <CostPanel cost={recipe.cost} servings={recipe.servings} />
          <IngredientsList ingredients={recipe.ingredients} />
          <NutritionPanel nutrition={recipe.nutrition} />
        </div>
      </div>
    </div>
  )
}
