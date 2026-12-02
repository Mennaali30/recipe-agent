import { lazy } from 'react'

// Route pages are lazy: each area is its own chunk, loaded the first time it is visited.
// (Kept apart from router.tsx so React Fast Refresh keeps working.)

const authPages = () => import('@/features/auth/pages')

export const AuthLayout = lazy(() => authPages().then((m) => ({ default: m.AuthLayout })))
export const LoginPage = lazy(() => authPages().then((m) => ({ default: m.LoginPage })))
export const RegisterPage = lazy(() => authPages().then((m) => ({ default: m.RegisterPage })))
export const ForgotPasswordPage = lazy(() =>
  authPages().then((m) => ({ default: m.ForgotPasswordPage })),
)
export const ResetPasswordPage = lazy(() =>
  authPages().then((m) => ({ default: m.ResetPasswordPage })),
)
export const VerifyEmailPage = lazy(() => authPages().then((m) => ({ default: m.VerifyEmailPage })))

/** Temporary UI-kit preview. Replaced by the real home page in feature/app-shell. */
export const ShowcasePage = lazy(() =>
  import('@/features/showcase').then((m) => ({ default: m.ShowcasePage })),
)
export const NotFoundPage = lazy(() => import('./pages/NotFoundPage'))
