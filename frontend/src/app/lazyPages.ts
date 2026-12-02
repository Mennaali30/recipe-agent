import { lazy } from 'react'

// Route pages are lazy: each page is its own chunk, loaded the first time it is visited.
// (Kept apart from router.tsx so React Fast Refresh keeps working.)

/** Temporary UI-kit preview. Replaced by the real home page in feature/app-shell. */
export const ShowcasePage = lazy(() =>
  import('@/features/showcase').then((m) => ({ default: m.ShowcasePage })),
)
export const NotFoundPage = lazy(() => import('./pages/NotFoundPage'))
