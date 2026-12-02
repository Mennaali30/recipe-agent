import { describe, expect, it } from 'vitest'
import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { RouteObject } from 'react-router'
import { tokenStorage } from '@/lib/auth/tokenStorage'
import { renderRoutes, Stub } from '@/test/renderRoute'
import { RequireAuth } from '@/features/auth'
import type { MealPlanOut, PlannedMeal } from '@/types/api'
import { keepPositions } from './hooks/useMealPlan'
import { MealPlansPage } from './pages/MealPlansPage'

const routes: RouteObject[] = [
  {
    element: <RequireAuth />,
    children: [
      { path: '/meal-plans', element: <MealPlansPage /> },
      { path: '/recipes/:id', element: <Stub name="recipe" /> },
    ],
  },
]
const SLOW = { timeout: 5000 }

function open() {
  tokenStorage.set('mock.u_demo000001')
  return renderRoutes(routes, '/meal-plans')
}

describe('keepPositions', () => {
  it('keeps each position’s day and meal type after a replan', () => {
    const prev = [1, 2, 3, 4].map(
      (d) => ({ day: d, slot: d, meal_type: 'lunch', recipe_id: `egy:${d}` }) as PlannedMeal,
    )
    const next = {
      meals: [1, 1, 1, 2].map((d, i) => ({
        day: d,
        slot: i + 1,
        meal_type: 'lunch',
        recipe_id: `egy:n${i}`,
      })),
    } as MealPlanOut
    expect(keepPositions(prev, next).meals.map((m) => [m.day, m.recipe_id])).toEqual([
      [1, 'egy:n0'],
      [2, 'egy:n1'],
      [3, 'egy:n2'],
      [4, 'egy:n3'],
    ])
  })
})

describe('meal plans page', () => {
  it('makes a 7-day plan within a budget, with a shopping list', async () => {
    const user = userEvent.setup()
    open()
    await user.type(await screen.findByLabelText('الميزانية (جنيه)'), '2000')
    await user.click(screen.getByRole('button', { name: 'اعمل الخطة' }))

    expect(await screen.findByRole('region', { name: 'اليوم 7' }, SLOW)).toBeInTheDocument()
    expect(screen.getByText('ضمن الميزانية')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'قايمة المشتريات' })).toBeInTheDocument()
  })

  it('changes one meal and keeps the days in place', async () => {
    const user = userEvent.setup()
    open()
    // 3 days, so there are unused recipes to swap in
    await user.selectOptions(await screen.findByLabelText('كام يوم؟'), '3')
    await user.click(screen.getByRole('button', { name: 'اعمل الخطة' }))
    const day3 = await screen.findByRole('region', { name: 'اليوم 3' }, SLOW)
    const before = within(day3).getByRole('link').textContent

    await user.click(within(day3).getByRole('button', { name: /^غيّر/ }))
    await waitFor(() =>
      expect(
        within(screen.getByRole('region', { name: 'اليوم 3' })).getByRole('link').textContent,
      ).not.toBe(before),
    )
    // still 3 days, one meal each (the backend's renumbering is corrected)
    for (let d = 1; d <= 3; d++) {
      expect(
        within(screen.getByRole('region', { name: `اليوم ${d}` })).getAllByRole('link'),
      ).toHaveLength(1)
    }
  })

  it('lists meals by number for "N meals" plans and ticks shopping items', async () => {
    const user = userEvent.setup()
    open()
    await user.click(await screen.findByRole('tab', { name: 'عدد وجبات' }))
    await user.selectOptions(screen.getByLabelText('كام وجبة؟'), '3')
    await user.click(screen.getByRole('button', { name: 'اعمل الخطة' }))

    expect(await screen.findByText('الوجبة 3', {}, SLOW)).toBeInTheDocument()
    const first = screen.getAllByRole('checkbox')[1] as HTMLInputElement // [0] is "use my pantry"
    await user.click(first)
    expect(first).toBeChecked()
  })

  it('keeps the plan after leaving the page', async () => {
    const user = userEvent.setup()
    const { unmount } = open()
    await user.click(await screen.findByRole('button', { name: 'اعمل الخطة' }))
    await screen.findByRole('region', { name: 'اليوم 1' }, SLOW)
    unmount()
    renderRoutes(routes, '/meal-plans')
    expect(await screen.findByRole('region', { name: 'اليوم 1' })).toBeInTheDocument()
  })

  it('explains when nothing fits the limits', async () => {
    const user = userEvent.setup()
    open()
    await user.selectOptions(await screen.findByLabelText('وقت الوجبة'), '30')
    await user.type(screen.getByLabelText('مش عايز'), 'بيض{Enter}فول{Enter}')
    await user.click(screen.getByRole('button', { name: 'اعمل الخطة' }))
    expect(await screen.findByText(/مفيش وصفات تناسب/, {}, SLOW)).toBeInTheDocument()
  })
})
