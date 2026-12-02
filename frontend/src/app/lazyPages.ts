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

export const HomePage = lazy(() =>
  import('@/features/home/pages').then((m) => ({ default: m.HomePage })),
)
export const ChatPage = lazy(() =>
  import('@/features/chat/pages').then((m) => ({ default: m.ChatPage })),
)
const recipePages = () => import('@/features/recipes/pages')
export const RecipesPage = lazy(() => recipePages().then((m) => ({ default: m.RecipesPage })))
export const RecipeDetailPage = lazy(() =>
  recipePages().then((m) => ({ default: m.RecipeDetailPage })),
)
export const PantryPage = lazy(() =>
  import('@/features/pantry/pages').then((m) => ({ default: m.PantryPage })),
)
export const MealPlansPage = lazy(() =>
  import('@/features/meal-plans/pages').then((m) => ({ default: m.MealPlansPage })),
)
export const BusinessPage = lazy(() =>
  import('@/features/business/pages').then((m) => ({ default: m.BusinessPage })),
)
/** Areas not built yet. Each one is replaced by its real page in its own feature branch. */
export const ComingSoonPage = lazy(() =>
  import('@/features/shell/pages').then((m) => ({ default: m.ComingSoonPage })),
)

export const NotFoundPage = lazy(() => import('./pages/NotFoundPage'))
