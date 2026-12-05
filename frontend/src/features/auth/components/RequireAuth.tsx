import { Navigate, Outlet, useLocation } from 'react-router'
import { PageLoader } from '@/components/layout'
import { useSession } from '../hooks/useSession'
import { SessionError } from './SessionError'

/**
 * Route guard: only logged-in users see the child routes. Others go to /login and come
 * back to the same page afterwards (?next=).
 */
export function RequireAuth() {
  const session = useSession()
  const location = useLocation()

  if (session.status === 'anonymous') {
    const next = `${location.pathname}${location.search}`
    const to = next === '/' ? '/login' : `/login?next=${encodeURIComponent(next)}`
    return <Navigate to={to} replace />
  }
  if (session.status === 'loading') return <PageLoader label="بنتأكد من حسابك…" />
  if (session.status === 'error')
    return <SessionError error={session.error} onRetry={session.retry} />
  return <Outlet />
}
