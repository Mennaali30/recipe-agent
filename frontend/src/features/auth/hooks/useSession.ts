import { isApiError } from '@/lib/api'
import type { MeOut } from '@/types/api'
import { useMeQuery } from '../api/queries'
import { useToken } from './useToken'

export type SessionStatus = 'anonymous' | 'loading' | 'authenticated' | 'error'

export interface Session {
  status: SessionStatus
  user: MeOut | undefined
  /** set when status is "error" (e.g. the server cannot be reached) */
  error: unknown
  retry: () => void
}

/**
 * Who is logged in.
 * - anonymous: no token (or it was rejected with 401; the API client clears it)
 * - loading: token found, checking it with /auth/me
 * - authenticated: /auth/me answered
 * - error: the check failed for another reason (network, 5xx); the token is kept
 *
 * @example const { status, user } = useSession()
 */
export function useSession(): Session {
  const token = useToken()
  const me = useMeQuery(Boolean(token))

  if (!token) return { status: 'anonymous', user: undefined, error: null, retry: () => {} }
  if (me.data) return { status: 'authenticated', user: me.data, error: null, retry: () => {} }
  if (me.isError && !(isApiError(me.error) && me.error.status === 401)) {
    return { status: 'error', user: undefined, error: me.error, retry: () => void me.refetch() }
  }
  return { status: 'loading', user: undefined, error: null, retry: () => {} }
}
