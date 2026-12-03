import { Link, useLocation, useNavigate } from 'react-router'
import { ArrowRight, Clock3, Flame, MessageCircle, Users, type LucideIcon } from 'lucide-react'
import { Pill } from '@/components/ui'
import { HeroBackdrop, HeroEdge } from '@/features/backdrop'
import type { RecipeDetail } from '@/types/api'
import { categoryLabel } from '../../labels'

/** Recipe title over the food photo, with time, servings and calories. */
export function RecipeHero({ recipe }: { recipe: RecipeDetail }) {
  const navigate = useNavigate()
  const location = useLocation()
  // "default" = this page was opened directly (no history inside the app to go back to)
  const goBack = () => (location.key === 'default' ? navigate('/recipes') : navigate(-1))

  const stats: { icon: LucideIcon; value: number; unit: string }[] = [
    ...(recipe.total_minutes != null
      ? [{ icon: Clock3, value: recipe.total_minutes, unit: 'دقيقة' }]
      : []),
    { icon: Users, value: recipe.servings, unit: 'أفراد' },
    ...(recipe.nutrition.calories != null
      ? [{ icon: Flame, value: Math.round(recipe.nutrition.calories), unit: 'سعرة للفرد' }]
      : []),
  ]

  return (
    <section className="relative isolate overflow-hidden rounded-card px-5 py-8 text-[#FFF5E6] [clip-path:inset(0_round_var(--radius-card))] sm:px-9 sm:py-10">
      <HeroBackdrop />
      <HeroEdge />
      <button
        type="button"
        onClick={goBack}
        className="inline-flex items-center gap-1.5 rounded-full bg-black/45 px-3 py-1.5 text-[13px] hover:bg-black/40"
      >
        <ArrowRight className="size-4" aria-hidden />
        رجوع للوصفات
      </button>
      <div className="mt-5 flex flex-wrap gap-2">
        <Pill tone="brand">مصري</Pill>
        <Pill tone="onPhoto">{categoryLabel(recipe.category)}</Pill>
      </div>
      <h1 className="mt-3 text-[clamp(30px,4.6vw,50px)] font-bold [text-shadow:0_2px_24px_rgb(0_0_0/.35)]">
        {recipe.name}
      </h1>
      {recipe.name_en && (
        <p className="text-sm text-[#FFF0DC]/75">
          <bdi>{recipe.name_en}</bdi>
        </p>
      )}
      <ul className="mt-6 flex flex-wrap gap-2.5">
        {stats.map(({ icon: Icon, value, unit }) => (
          <li key={unit} className="flex items-center gap-2 rounded-2xl bg-black/45 px-3.5 py-2">
            <Icon className="size-4 text-[#F2BE5C]" aria-hidden />
            <span className="font-display text-lg font-semibold tabular">{value}</span>
            <span className="text-[13px] text-[#FFF0DC]/80">{unit}</span>
          </li>
        ))}
        <li>
          <Link
            to={`/chat?q=${encodeURIComponent(`عايز أعمل ${recipe.name}`)}`}
            className="flex h-full items-center gap-2 rounded-2xl bg-[#F2BE5C] px-3.5 py-2 text-sm font-semibold text-[#21170C] hover:brightness-105"
          >
            <MessageCircle className="size-4" aria-hidden />
            اسأل عنها في الشات
          </Link>
        </li>
      </ul>
    </section>
  )
}
