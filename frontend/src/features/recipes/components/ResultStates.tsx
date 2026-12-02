import type { ReactNode } from 'react'
import { ChefHat, RotateCcw, SearchX } from 'lucide-react'
import { Button, Card, Skeleton } from '@/components/ui'
import { errorMessage } from '@/lib/api'
import type { RecipeSummary } from '@/types/api'
import { RecipeCard } from './RecipeCard'

export function RecipeGrid({
  recipes,
  matchIngredients = true,
}: {
  recipes: RecipeSummary[]
  matchIngredients?: boolean
}) {
  return (
    <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
      {recipes.map((r) => (
        <RecipeCard key={String(r.recipe_id)} recipe={r} matchIngredients={matchIngredients} />
      ))}
    </div>
  )
}

export function RecipeGridSkeleton() {
  return (
    <div
      className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3"
      aria-busy="true"
      aria-label="بنجيب الوصفات"
    >
      {Array.from({ length: 4 }, (_, i) => (
        <Card key={i}>
          <Card.Body>
            <Skeleton className="h-5 w-24" />
            <Skeleton className="h-6 w-2/3" />
            <Skeleton className="h-3 w-1/2" />
            <Skeleton className="h-2 w-full" />
            <div className="flex gap-2">
              <Skeleton className="h-6 w-14 rounded-full" />
              <Skeleton className="h-6 w-16 rounded-full" />
              <Skeleton className="h-6 w-12 rounded-full" />
            </div>
          </Card.Body>
        </Card>
      ))}
    </div>
  )
}

/** Big centered message for idle / empty / error. */
export function ResultMessage({
  icon,
  title,
  children,
}: {
  icon: 'idle' | 'empty'
  title: string
  children?: ReactNode
}) {
  const Icon = icon === 'idle' ? ChefHat : SearchX
  return (
    <Card>
      <Card.Body className="items-center py-12 text-center">
        <span className="grid size-14 place-items-center rounded-2xl bg-primary/14 text-primary-ink">
          <Icon className="size-7" aria-hidden />
        </span>
        <h2 className="text-xl font-semibold">{title}</h2>
        {children && <div className="max-w-md text-sm text-muted">{children}</div>}
      </Card.Body>
    </Card>
  )
}

export function ResultError({ error, onRetry }: { error: unknown; onRetry: () => void }) {
  return (
    <Card>
      <Card.Body role="alert" className="items-center py-10 text-center">
        <p className="text-muted">{errorMessage(error)}</p>
        <Button variant="ghost" onClick={onRetry}>
          <RotateCcw aria-hidden />
          جرّب تاني
        </Button>
      </Card.Body>
    </Card>
  )
}
