import { describe, expect, it } from 'vitest'
import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { RouteObject } from 'react-router'
import { tokenStorage } from '@/lib/auth/tokenStorage'
import { renderRoutes } from '@/test/renderRoute'
import { RequireAuth } from '@/features/auth'
import { translateNote } from './notes'
import { BusinessPage } from './pages/BusinessPage'

const routes: RouteObject[] = [
  { element: <RequireAuth />, children: [{ path: '/business', element: <BusinessPage /> }] },
]
const SLOW = { timeout: 5000 }

function open() {
  tokenStorage.set('mock.u_demo000001')
  return renderRoutes(routes, '/business')
}

async function addDish(user: ReturnType<typeof userEvent.setup>, query: string, name: RegExp) {
  await user.type(await screen.findByLabelText('ضيف طبق للمنيو', {}, SLOW), query)
  await user.click(
    await within(await screen.findByRole('list', { name: 'نتايج البحث' }, SLOW)).findByRole(
      'button',
      { name },
      SLOW,
    ),
  )
}

describe('business notes', () => {
  it('translates the backend notes and keeps unknown ones', () => {
    expect(translateNote('break-even needs every meal priced and every cost known')).toContain(
      'نقطة التعادل',
    )
    expect(translateNote('quantity not available for: ملح, كمون')).toBe(
      'الكمية مش محددة في الوصفة لـ: ملح, كمون',
    )
    expect(translateNote('something new')).toBe('something new')
  })
})

describe('business page', () => {
  it('prices a menu: KPIs, chart, table, margin and break-even', async () => {
    const user = userEvent.setup()
    open()
    await addDish(user, 'كشري', /كشري مصري/)
    const priceInput = screen.getByLabelText('سعر الوجبة (ج.م)')
    await user.type(priceInput, '30')
    await user.type(screen.getByLabelText('مصاريف ثابتة (ج.م)'), '1500')
    await user.click(screen.getByRole('button', { name: 'احسب المنيو' }))

    expect(
      await screen.findByRole('heading', { name: 'الإيراد والتكلفة لكل طبق' }, SLOW),
    ).toBeInTheDocument()
    expect(screen.getByRole('table')).toBeInTheDocument()
    // koshari: 62.5 EGP / 4 servings = 15.625 per meal; sold at 30 -> (30 - 15.625) / 30 = 47.9%
    expect(within(screen.getByRole('table')).getByText('47.9%')).toBeInTheDocument()
    expect(screen.getByText('لازم تبيع')).toBeInTheDocument()
  })

  it('does not show profit when a dish cost is incomplete', async () => {
    const user = userEvent.setup()
    open()
    await addDish(user, 'صينية', /صينية بطاطس بالفراخ/)
    await user.type(screen.getByLabelText('سعر الوجبة (ج.م)'), '90')
    await user.click(screen.getByRole('button', { name: 'احسب المنيو' }))
    expect(await screen.findByText(/الربح والهامش مش محسوبين/, {}, SLOW)).toBeInTheDocument()
    expect(screen.getByText('تكلفة ناقصة')).toBeInTheDocument()
  })

  it('runs a what-if break-even and explains a loss', async () => {
    const user = userEvent.setup()
    open()
    await addDish(user, 'كشري', /كشري مصري/)
    await user.click(screen.getByRole('button', { name: 'احسب المنيو' }))
    await screen.findByRole('heading', { name: 'نقطة التعادل' }, SLOW)
    const card = screen
      .getByRole('heading', { name: 'نقطة التعادل' })
      .closest('div.glass') as HTMLElement
    await user.clear(within(card).getByLabelText('مصاريف ثابتة'))
    await user.type(within(card).getByLabelText('مصاريف ثابتة'), '1000')
    await user.type(within(card).getByLabelText('سعر الوجبة'), '10')
    await user.click(within(card).getByRole('button', { name: 'احسب' }))
    expect(await within(card).findByText(/عمرها ما هتتغطى/)).toBeInTheDocument()
  })
})

describe('dish picker', () => {
  it('never shows the previous search results while a new search loads', async () => {
    const user = userEvent.setup()
    open()
    await addDish(user, 'كشري', /كشري مصري/)
    await user.type(screen.getByLabelText('ضيف طبق للمنيو'), 'ملوخية')
    // while loading: no stale "كشري" button to click by mistake
    const list = screen.getByRole('list', { name: 'نتايج البحث' })
    expect(within(list).queryByRole('button', { name: /كشري/ })).not.toBeInTheDocument()
    expect(
      await within(list).findByRole('button', { name: /ملوخية بالفراخ/ }, SLOW),
    ).toBeInTheDocument()
  })
})
