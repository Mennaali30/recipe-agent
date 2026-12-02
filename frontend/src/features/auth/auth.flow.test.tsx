import { describe, expect, it } from 'vitest'
import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { RouteObject } from 'react-router'
import { tokenStorage } from '@/lib/auth/tokenStorage'
import { DEMO_EMAIL, DEMO_PASSWORD } from '@/mocks/db'
import { renderRoutes, Stub } from '@/test/renderRoute'
import { PublicOnly, RequireAuth } from './index'
import { LoginPage } from './pages/LoginPage'
import { RegisterPage } from './pages/RegisterPage'
import { ResetPasswordPage } from './pages/ResetPasswordPage'

const routes: RouteObject[] = [
  {
    element: <PublicOnly />,
    children: [
      { path: '/login', element: <LoginPage /> },
      { path: '/register', element: <RegisterPage /> },
    ],
  },
  { path: '/reset-password', element: <ResetPasswordPage /> },
  {
    element: <RequireAuth />,
    children: [
      { path: '/', element: <Stub name="home" /> },
      { path: '/pantry', element: <Stub name="pantry" /> },
    ],
  },
]

const emailField = () => screen.getByLabelText('الإيميل')
const passwordField = () => screen.getByLabelText('الباسورد')

describe('auth flow', () => {
  it('sends a logged-out visitor to /login and back to the page after logging in', async () => {
    const user = userEvent.setup()
    const { router } = renderRoutes(routes, '/pantry')

    await screen.findByRole('heading', { name: 'أهلاً بيك تاني' })
    expect(router.state.location.search).toBe('?next=%2Fpantry')

    await user.type(emailField(), DEMO_EMAIL)
    await user.type(passwordField(), DEMO_PASSWORD)
    await user.click(screen.getByRole('button', { name: 'دخول' }))

    await screen.findByRole('heading', { name: 'pantry' })
    expect(tokenStorage.get()).toBe('mock.u_demo000001')
  })

  it('shows field errors without calling the server', async () => {
    const user = userEvent.setup()
    renderRoutes(routes, '/login')
    await user.click(await screen.findByRole('button', { name: 'دخول' }))
    expect(await screen.findByText('اكتب الإيميل.')).toBeInTheDocument()
    expect(screen.getByText('اكتب الباسورد.')).toBeInTheDocument()
  })

  it('shows the Arabic message for wrong credentials and keeps the email', async () => {
    const user = userEvent.setup()
    renderRoutes(routes, '/login')
    await user.type(await screen.findByLabelText('الإيميل'), DEMO_EMAIL)
    await user.type(passwordField(), 'wrong-password')
    await user.click(screen.getByRole('button', { name: 'دخول' }))

    expect(await screen.findByText('الإيميل أو الباسورد غلط.')).toBeInTheDocument()
    expect(emailField()).toHaveValue(DEMO_EMAIL)
  })

  it('marks an email that is already registered', async () => {
    const user = userEvent.setup()
    renderRoutes(routes, '/register')
    await user.type(await screen.findByLabelText('الإيميل'), DEMO_EMAIL)
    await user.type(screen.getByLabelText('الباسورد'), 'newpassword1')
    await user.type(screen.getByLabelText('أكّد الباسورد'), 'newpassword1')
    await user.click(screen.getByRole('button', { name: 'إنشاء الحساب' }))

    expect(await screen.findByText('الإيميل ده عليه حساب بالفعل.')).toBeInTheDocument()
  })

  it('registers a new account and logs straight in', async () => {
    const user = userEvent.setup()
    renderRoutes(routes, '/register')
    await user.type(await screen.findByLabelText('الإيميل'), 'new.cook@example.com')
    await user.type(screen.getByLabelText('الباسورد'), 'newpassword1')
    await user.type(screen.getByLabelText('أكّد الباسورد'), 'newpassword1')
    await user.click(screen.getByRole('button', { name: 'إنشاء الحساب' }))

    await screen.findByRole('heading', { name: 'home' })
    expect(tokenStorage.get()).toMatch(/^mock\.u_/)
  })

  it('sends a logged-in user away from /login', async () => {
    tokenStorage.set('mock.u_demo000001')
    renderRoutes(routes, '/login?next=%2Fpantry')
    await screen.findByRole('heading', { name: 'pantry' })
  })

  it('logs out when the saved token is rejected', async () => {
    tokenStorage.set('mock.u_gone')
    const { router } = renderRoutes(routes, '/')
    await screen.findByRole('heading', { name: 'أهلاً بيك تاني' })
    expect(router.state.location.pathname).toBe('/login')
    await waitFor(() => expect(tokenStorage.get()).toBeNull())
  })

  it('explains a reset link without a token', async () => {
    renderRoutes(routes, '/reset-password')
    expect(await screen.findByRole('heading', { name: 'اللينك ناقص' })).toBeInTheDocument()
  })
})
