import { Navigate, Outlet, useSearchParams } from 'react-router'
import { PageLoader } from '@/components/layout'
import { useSession } from '../hooks/useSession'
import { safeNext } from '../validation'

/** Route guard for login / register / forgot: a logged-in user is sent on to the app. */
export function PublicOnly() {
  const session = useSession()
  const [params] = useSearchParams()

  if (session.status === 'authenticated')
    return <Navigate to={safeNext(params.get('next'))} replace />
  if (session.status === 'loading') return <PageLoader label="بنتأكد من حسابك…" />
  // anonymous, or the check failed: let them log in again
  return <Outlet />
}
