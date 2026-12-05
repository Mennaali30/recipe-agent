import { describe, expect, it } from 'vitest'
import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { RouteObject } from 'react-router'
import { tokenStorage } from '@/lib/auth/tokenStorage'
import { renderRoutes, Stub } from '@/test/renderRoute'
import { RequireAuth } from '@/features/auth'
import { AppShell } from './components/AppShell'

const routes: RouteObject[] = [
  { path: '/login', element: <Stub name="صفحة الدخول" /> },
  {
    element: <RequireAuth />,
    children: [
      {
        element: <AppShell />,
        children: [
          { path: '/pantry', element: <Stub name="مطبخي" /> },
          { path: '/chat', element: <Stub name="الشات" /> },
          { path: '/profile', element: <Stub name="صفحة حسابي" /> },
        ],
      },
    ],
  },
]
const SLOW = { timeout: 5000 }

function open(path = '/pantry') {
  tokenStorage.set('mock.u_demo000001')
  return renderRoutes(routes, path)
}

describe('top bar', () => {
  it('shows where you are, and the logo links home', async () => {
    open()
    const bar = await screen.findByRole('banner', {}, SLOW)
    expect(within(bar).getByText('التلاجة والدولاب وتواريخ الصلاحية')).toBeInTheDocument()
    expect(within(bar).getByRole('link', { name: 'مطبخك، الرئيسية' })).toHaveAttribute('href', '/')
  })

  it('shows the account in the sidebar, logs out from there, and switches the theme', async () => {
    const user = userEvent.setup()
    const { router } = open()
    const sidebar = await screen.findByRole('complementary', { name: 'القائمة الجانبية' }, SLOW)
    const account = within(sidebar).getByRole('link', { name: 'حسابي: demo@matbakhak.app' })
    expect(account).toHaveAttribute('href', '/profile')
    expect(within(sidebar).getByText('demo@matbakhak.app')).toBeInTheDocument()

    const bar = screen.getByRole('banner')
    await user.click(within(bar).getByRole('button', { name: 'الوضع الغامق' }))
    await user.click(within(bar).getByRole('button', { name: 'الوضع الفاتح' }))

    await user.click(within(sidebar).getByRole('button', { name: 'تسجيل الخروج' }))
    await waitFor(() => expect(router.state.location.pathname).toBe('/login'), SLOW)
    expect(tokenStorage.get()).toBeNull()
  })

  it('Ctrl+K opens the chat', async () => {
    const user = userEvent.setup()
    const { router } = open()
    await screen.findByRole('banner', {}, SLOW)
    await user.keyboard('{Control>}k{/Control}')
    await waitFor(() => expect(router.state.location.pathname).toBe('/chat'))
  })
})
