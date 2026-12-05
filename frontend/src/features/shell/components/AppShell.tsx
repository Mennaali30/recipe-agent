import { Suspense, useState } from 'react'
import { Outlet, useLocation } from 'react-router'
import { ErrorBoundary } from 'react-error-boundary'
import { ErrorFallback, PageLoader } from '@/components/layout'
import { BottomNav } from './BottomNav'
import { MobileMenu } from './MobileMenu'
import { Sidebar } from './Sidebar'
import { Topbar } from './Topbar'

/**
 * Layout of every logged-in page: sidebar (desktop) or menu + bottom bar (phone),
 * top bar, and the page. Each page has its own error boundary and loading state,
 * so a crash or a slow page never takes the navigation down with it.
 */
export function AppShell() {
  const [menuOpen, setMenuOpen] = useState(false)
  const { pathname } = useLocation()

  return (
    <div className="mx-auto flex min-h-dvh max-w-[1440px] gap-5 p-3 sm:p-4">
      <a
        href="#main"
        className="sr-only z-50 rounded-xl bg-primary px-4 py-2 font-semibold text-on-primary focus:not-sr-only focus:fixed focus:start-3 focus:top-3"
      >
        انتقل للمحتوى
      </a>
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col gap-5">
        <Topbar onOpenMenu={() => setMenuOpen(true)} />
        <main
          id="main"
          className="min-w-0 flex-1 pb-[calc(5.5rem+env(safe-area-inset-bottom))] lg:pb-4"
        >
          <ErrorBoundary FallbackComponent={ErrorFallback} resetKeys={[pathname]}>
            <Suspense fallback={<PageLoader />}>
              <Outlet />
            </Suspense>
          </ErrorBoundary>
        </main>
      </div>
      <MobileMenu open={menuOpen} onClose={() => setMenuOpen(false)} />
      <BottomNav />
    </div>
  )
}
