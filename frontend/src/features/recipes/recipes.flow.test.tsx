import { describe, expect, it } from 'vitest'
import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { RouteObject } from 'react-router'
import { tokenStorage } from '@/lib/auth/tokenStorage'
import { renderRoutes, Stub } from '@/test/renderRoute'
import { RequireAuth } from '@/features/auth'
import { RecipeDetailPage } from './pages/RecipeDetailPage'
import { RecipesPage } from './pages/RecipesPage'

const routes: RouteObject[] = [
  {
    element: <RequireAuth />,
    children: [
      { path: '/recipes', element: <RecipesPage /> },
      { path: '/recipes/:recipeId', element: <RecipeDetailPage /> },
      { path: '/chat', element: <Stub name="chat" /> },
    ],
  },
]
const SLOW = { timeout: 5000 }

function open(path = '/recipes') {
  tokenStorage.set('mock.u_demo000001') // the demo account has a saved peanut allergy
  return renderRoutes(routes, path)
}

describe('recipe search by ingredients', () => {
  it('finds recipes, shows what you have and what is missing, and keeps the search in the URL', async () => {
    const user = userEvent.setup()
    const { router } = open()
    expect(await screen.findByRole('heading', { name: 'قولنا عندك إيه' })).toBeInTheDocument()

    await user.type(screen.getByLabelText('عندك إيه؟'), 'فراخ{Enter}ثوم{Enter}')
    await user.click(screen.getByRole('button', { name: 'دوّر على وصفات' }))

    expect(await screen.findByText(/لقينا/, {}, SLOW)).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'صينية بطاطس بالفراخ' })).toBeInTheDocument()
    // saved allergy applied and explained
    expect(screen.getByText('الفول السوداني')).toBeInTheDocument()
    expect(new URLSearchParams(router.state.location.search).get('i')).toBe('فراخ,ثوم')
  })

  it('adds pantry items with one tap', async () => {
    const user = userEvent.setup()
    open()
    const fromPantry = await screen.findByText('من مطبخك', {}, SLOW)
    const group = fromPantry.parentElement?.parentElement as HTMLElement
    await user.click(within(group).getByRole('button', { name: 'رز' }))
    expect(screen.getByRole('button', { name: 'شيل رز' })).toBeInTheDocument()
  })

  it('respects the time limit', async () => {
    open('/recipes?mode=ingredients&i=' + encodeURIComponent('فراخ,رز') + '&t=30')
    await screen.findByText(/لقينا/, {}, SLOW)
    expect(screen.queryByRole('heading', { name: 'ملوخية بالفراخ' })).not.toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'فراخ بالرز والثوم' })).toBeInTheDocument()
  })

  it('offers the chat for international recipes (no detail page)', async () => {
    open('/recipes?mode=ingredients&i=' + encodeURIComponent('بيض,بطاطس'))
    await screen.findByRole('heading', { name: 'أومليت إسباني' }, SLOW)
    expect(screen.getAllByRole('link', { name: 'اسأل عنها في الشات' }).length).toBeGreaterThan(0)
  })
})

describe('recipe search by name and detail', () => {
  it('finds koshari and opens its detail page with cost and steps', async () => {
    const user = userEvent.setup()
    open('/recipes?mode=name')
    await user.click(await screen.findByRole('button', { name: 'كشري' }))
    await screen.findByRole('heading', { name: 'كشري مصري' }, SLOW)
    expect(screen.getByText(/التكلفة التقريبية: 55–70 جنيه/)).toBeInTheDocument()

    await user.click(screen.getByRole('link', { name: 'الوصفة والتكلفة' }))
    expect(
      await screen.findByRole('heading', { name: 'كشري مصري', level: 1 }, SLOW),
    ).toBeInTheDocument()
    expect(screen.getByText('55 – 70 ج.م')).toBeInTheDocument()

    const firstStep = screen.getByRole('button', { name: /اسلق العدس/ })
    await user.click(firstStep)
    expect(firstStep).toHaveAttribute('aria-pressed', 'true')
  })

  it('explains recipes hidden by a saved allergy', async () => {
    open('/recipes?mode=name&q=' + encodeURIComponent('بسبوسة'))
    expect(await screen.findByText(/خبّينا/, {}, SLOW)).toBeInTheDocument()
    expect(screen.getByText('بسبوسة بالمكسرات')).toBeInTheDocument()
  })

  it('says when there is no Egyptian recipe and shows international ones', async () => {
    open('/recipes?mode=name&q=omelette')
    expect(await screen.findByText(/مفيش وصفة مصرية بالاسم ده/, {}, SLOW)).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'أومليت إسباني' })).toBeInTheDocument()
  })

  it('shows a partial cost as "at least" with what is not priced', async () => {
    open('/recipes/' + encodeURIComponent('egy:potato-chicken-075'))
    expect(await screen.findByText('الوصفة كلها، على الأقل', {}, SLOW)).toBeInTheDocument()
    expect(screen.getByText(/التكلفة الحقيقية أعلى/)).toBeInTheDocument()
  })

  it('refuses to show a recipe with a saved allergen', async () => {
    open('/recipes/' + encodeURIComponent('egy:basbousa-090'))
    expect(
      await screen.findByRole('heading', { name: 'الوصفة دي فيها حاجة من حساسياتك' }, SLOW),
    ).toBeInTheDocument()
  })

  it('handles an id that is not an Egyptian recipe', async () => {
    open('/recipes/101')
    expect(await screen.findByRole('heading', { name: 'الوصفة دي مش موجودة' })).toBeInTheDocument()
  })
})
