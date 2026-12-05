import { Suspense } from 'react'
import { Outlet, useLocation } from 'react-router'
import { ErrorBoundary } from 'react-error-boundary'
import { ErrorFallback, PageLoader } from '@/components/layout'
import { AuthSync } from '@/features/auth'
import { PageBackdrop, useBackdropRotation, useParallax } from '@/features/backdrop'

/** Wraps every page: photo background, page-level error boundary and lazy-route loading. */
export function RootLayout() {
  useBackdropRotation()
  useParallax()
  const { pathname } = useLocation()

  return (
    <>
      <AuthSync />
      <PageBackdrop />
      {/* resetKeys: leaving a crashed page clears the error */}
      <ErrorBoundary FallbackComponent={ErrorFallback} resetKeys={[pathname]}>
        <Suspense fallback={<PageLoader />}>
          <Outlet />
        </Suspense>
      </ErrorBoundary>
    </>
  )
}
