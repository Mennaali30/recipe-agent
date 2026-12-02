import { describe, expect, it } from 'vitest'
import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import type { RouteObject } from 'react-router'
import { tokenStorage } from '@/lib/auth/tokenStorage'
import { server } from '@/mocks/server'
import { api } from '@/mocks/utils'
import { renderRoutes, Stub } from '@/test/renderRoute'
import { RequireAuth } from '@/features/auth'
import { AppShell } from '@/features/shell'
import { ComingSoonPage } from '@/features/shell/pages'
import { HomePage } from './pages/HomePage'

const routes: RouteObject[] = [
  { path: '/login', element: <Stub name="login" /> },
  {
    element: <RequireAuth />,
    children: [
      {
        element: <AppShell />,
        children: [
          { path: '/', element: <HomePage /> },
          { path: '/pantry', element: <ComingSoonPage /> },
          { path: '/chat', element: <Stub name="chat" /> },
        ],
      },
    ],
  },
]

function loginAsDemo() {
  tokenStorage.set('mock.u_demo000001')
}

describe('home page', () => {
  it('greets the user and shows pantry alerts and saved allergies from the API', async () => {
    loginAsDemo()
    renderRoutes(routes, '/')

    // greeting by time of day + the name from the email
    expect(await screen.findByText(/، demo$/)).toBeInTheDocument()

    const alerts = (await screen.findByRole('heading', { name: 'تنبيهات مطبخك' })).closest(
      'div.glass',
    ) as HTMLElement
    expect(await within(alerts).findByText('زبادي')).toBeInTheDocument()
    expect(within(alerts).getByText('لبن')).toBeInTheDocument()
    expect(within(alerts).getAllByText('منتهي').length).toBeGreaterThan(0)

    expect(await screen.findByText('الفول السوداني')).toBeInTheDocument()
  })

  it('shows a friendly empty state when nothing needs attention', async () => {
    loginAsDemo()
    server.use(
      http.get(api('/pantry/expiring'), () =>
        HttpResponse.json({ expired: [], expiring_soon: [], within_days: 3 }),
      ),
      http.get(api('/pantry/low-stock'), () => HttpResponse.json([])),
    )
    renderRoutes(routes, '/')
    expect(await screen.findByText(/مطبخك تمام/)).toBeInTheDocument()
  })

  it('keeps the page working when one card fails', async () => {
    loginAsDemo()
    server.use(
      http.get(api('/pantry/low-stock'), () =>
        HttpResponse.json({ error: { code: 'server_error', message: 'boom' } }, { status: 500 }),
      ),
    )
    renderRoutes(routes, '/')
    expect(
      await screen.findByRole('button', { name: 'جرّب تاني' }, { timeout: 4000 }),
    ).toBeInTheDocument()
    expect(await screen.findByText('الفول السوداني')).toBeInTheDocument()
  })

  it('sends the quick question to the chat page', async () => {
    const user = userEvent.setup()
    loginAsDemo()
    const { router } = renderRoutes(routes, '/')
    await user.type(await screen.findByLabelText('اكتب المكونات اللي عندك'), 'فراخ ورز')
    await user.click(screen.getByRole('button', { name: 'اسأل' }))
    await screen.findByRole('heading', { name: 'chat' })
    expect(new URLSearchParams(router.state.location.search).get('q')).toBe('فراخ ورز')
  })

  it('navigates from the sidebar and marks the current page', async () => {
    const user = userEvent.setup()
    loginAsDemo()
    renderRoutes(routes, '/')
    const nav = await screen.findAllByRole('navigation', { name: 'أقسام التطبيق' })
    await user.click(within(nav[0] as HTMLElement).getByRole('link', { name: 'مطبخي' }))

    expect(await screen.findByRole('heading', { name: 'مطبخي' })).toBeInTheDocument()
    expect(within(nav[0] as HTMLElement).getByRole('link', { name: 'مطبخي' })).toHaveAttribute(
      'aria-current',
      'page',
    )
  })
})
