import { describe, expect, it } from 'vitest'
import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { RouteObject } from 'react-router'
import { tokenStorage } from '@/lib/auth/tokenStorage'
import { pantryOf } from '@/mocks/handlers/pantry'
import { renderRoutes, Stub } from '@/test/renderRoute'
import { RequireAuth } from '@/features/auth'
import { PantryPage } from './pages/PantryPage'

const DEMO = 'u_demo000001'
const routes: RouteObject[] = [
  {
    element: <RequireAuth />,
    children: [
      { path: '/pantry', element: <PantryPage /> },
      { path: '/recipes', element: <Stub name="recipes" /> },
    ],
  },
]
const SLOW = { timeout: 5000 }
// the use / set form (the add dialog has its own unit field)
const useForm = () => within(screen.getByPlaceholderText('الكمية').closest('form') as HTMLElement)

function open() {
  tokenStorage.set(`mock.${DEMO}`)
  return renderRoutes(routes, '/pantry')
}

describe('pantry page', () => {
  it('shows items in their fridge zones with a summary', async () => {
    open()
    const freezer = await screen.findByRole('region', { name: 'الفريزر' }, SLOW)
    expect(within(freezer).getByRole('button', { name: /فراخ/ })).toBeInTheDocument()
    expect(
      within(screen.getByRole('region', { name: 'الدولاب' })).getByRole('button', { name: /رز/ }),
    ).toBeInTheDocument()
    const summary = screen.getByRole('list', { name: 'ملخص المطبخ' })
    expect(within(summary).getByText('منتهي')).toBeInTheDocument()
  })

  it('uses some of an item and updates the amount', async () => {
    const user = userEvent.setup()
    open()
    await user.click(await screen.findByRole('button', { name: /^رز،/ }, SLOW))
    await user.click(screen.getByRole('button', { name: 'استخدمت منه' }))
    await user.type(screen.getByPlaceholderText('الكمية'), '500')
    await user.selectOptions(useForm().getByLabelText('الوحدة'), 'g')
    await user.click(screen.getByRole('button', { name: 'خصم من المطبخ' }))

    expect(await screen.findByText('خصمنا من رز.')).toBeInTheDocument()
    expect(pantryOf(DEMO).find((i) => i.name === 'رز')?.quantity).toBe(1500)
  })

  it('explains in Arabic when you use more than you have', async () => {
    const user = userEvent.setup()
    open()
    await user.click(await screen.findByRole('button', { name: /^زيت،/ }, SLOW))
    await user.click(screen.getByRole('button', { name: 'استخدمت منه' }))
    await user.type(screen.getByPlaceholderText('الكمية'), '5')
    await user.selectOptions(useForm().getByLabelText('الوحدة'), 'l')
    await user.click(screen.getByRole('button', { name: 'خصم من المطبخ' }))
    expect(await screen.findByText('الكمية اللي في مطبخك أقل من كده.')).toBeInTheDocument()
  })

  it('throws an item away after a confirmation', async () => {
    const user = userEvent.setup()
    open()
    await user.click(await screen.findByRole('button', { name: /^زبادي،/ }, SLOW))
    await user.click(screen.getByRole('button', { name: 'ارميه' }))
    await user.click(screen.getByRole('button', { name: 'أيوه، ارميه' }))
    await waitFor(() =>
      expect(screen.queryByRole('button', { name: /^زبادي،/ })).not.toBeInTheDocument(),
    )
    // the result note still appears although the detail card closed
    expect(await screen.findByText('رمينا الزبادي.')).toBeInTheDocument()
    expect(pantryOf(DEMO).find((i) => i.name === 'زبادي')?.quantity).toBe(0)
  })

  it('adds an item from the dialog and selects it', async () => {
    const user = userEvent.setup()
    open()
    await user.click(await screen.findByRole('button', { name: 'ضيف' }, SLOW))
    const dialog = screen.getByRole('dialog', { name: 'ضيف للمطبخ' })
    await user.type(within(dialog).getByLabelText('الصنف'), 'جبنة رومي')
    await user.type(within(dialog).getByLabelText('الكمية'), '250')
    await user.selectOptions(within(dialog).getByLabelText('الوحدة'), 'g')
    await user.click(within(dialog).getByRole('button', { name: 'ضيف للمطبخ' }))

    expect(await screen.findByText('ضفنا جبنة رومي.')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'جبنة رومي' })).toBeInTheDocument()
  })

  it('switches to the list view', async () => {
    const user = userEvent.setup()
    open()
    await screen.findByRole('region', { name: 'الفريزر' }, SLOW)
    await user.click(screen.getByRole('tab', { name: 'قايمة' }))
    expect(screen.queryByRole('region', { name: 'الفريزر' })).not.toBeInTheDocument()
    expect(screen.getAllByRole('button', { name: /فراخ/ }).length).toBeGreaterThan(0)
  })
})
