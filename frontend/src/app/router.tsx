import { createBrowserRouter } from 'react-router'
import { PublicOnly, RequireAuth } from '@/features/auth'
import { RootLayout } from './RootLayout'
import {
  AuthLayout,
  ForgotPasswordPage,
  LoginPage,
  NotFoundPage,
  RegisterPage,
  ResetPasswordPage,
  ShowcasePage,
  VerifyEmailPage,
} from './lazyPages'

/**
 * Paths /reset-password and /verify-email must stay as they are: the backend mailer builds
 * those links as <RECIPE_APP_URL>/reset-password?token=... and /verify-email?token=...
 */
export const router = createBrowserRouter([
  {
    element: <RootLayout />,
    children: [
      {
        element: <AuthLayout />,
        children: [
          {
            // logged-in users skip these
            element: <PublicOnly />,
            children: [
              { path: 'login', element: <LoginPage /> },
              { path: 'register', element: <RegisterPage /> },
              { path: 'forgot-password', element: <ForgotPasswordPage /> },
            ],
          },
          // opened from emails: work logged in or not
          { path: 'reset-password', element: <ResetPasswordPage /> },
          { path: 'verify-email', element: <VerifyEmailPage /> },
        ],
      },
      {
        element: <RequireAuth />,
        children: [
          // Temporary home: the UI kit preview, until feature/app-shell.
          { index: true, element: <ShowcasePage /> },
        ],
      },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
])
