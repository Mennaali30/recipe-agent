import { createBrowserRouter } from 'react-router'
import { PublicOnly, RequireAuth } from '@/features/auth'
import { AppShell } from '@/features/shell'
import { RootLayout } from './RootLayout'
import {
  AuthLayout,
  BusinessPage,
  ChatPage,
  ComingSoonPage,
  ForgotPasswordPage,
  HomePage,
  LoginPage,
  MealPlansPage,
  NotFoundPage,
  PantryPage,
  RecipeDetailPage,
  RecipesPage,
  RegisterPage,
  ResetPasswordPage,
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
          {
            element: <AppShell />,
            children: [
              { index: true, element: <HomePage /> },
              // replaced one by one by the real pages
              { path: 'chat', element: <ChatPage /> },
              { path: 'recipes', element: <RecipesPage /> },
              { path: 'recipes/:recipeId', element: <RecipeDetailPage /> },
              { path: 'pantry', element: <PantryPage /> },
              { path: 'meal-plans', element: <MealPlansPage /> },
              { path: 'business', element: <BusinessPage /> },
              { path: 'profile', element: <ComingSoonPage /> },
            ],
          },
        ],
      },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
])
