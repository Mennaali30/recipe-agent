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

  it('opens the account menu: email, حسابي, theme, log out', async () => {
    const user = userEvent.setup()
    const { router } = open()
    await user.click(await screen.findByRole('button', { name: /حسابك/ }, SLOW))
    const menu = screen.getByRole('menu', { name: 'حسابك' })
    expect(within(menu).getByText('demo@matbakhak.app')).toBeInTheDocument()

    await user.keyboard('{Escape}')
    expect(screen.queryByRole('menu')).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /حسابك/ }))
    await user.click(screen.getByRole('menuitem', { name: 'حسابي' }))
    expect(await screen.findByRole('heading', { name: 'صفحة حسابي' })).toBeInTheDocument()
    expect(screen.queryByRole('menu')).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /حسابك/ }))
    await user.click(screen.getByRole('menuitem', { name: 'تسجيل الخروج' }))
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
