import { useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router'
import { tokenStorage } from '@/lib/auth/tokenStorage'
import type { MeOut, TokenOut } from '@/types/api'
import { authKeys } from '../api/queries'

/**
 * Log in / log out helpers.
 * - signIn: keep the token and fill the /auth/me cache from the login answer (no extra request)
 * - signOut: forget the token and every cached server answer, then go to /login
 */
export function useAuthActions() {
  const queryClient = useQueryClient()
  const navigate = useNavigate()

  function signIn(session: TokenOut) {
    if (!session.token) return
    queryClient.clear() // nothing from a previous account may leak into this one
    tokenStorage.set(session.token)
    const me: MeOut = { user_id: session.user_id, email: session.email, verified: session.verified }
    queryClient.setQueryData(authKeys.me(), me)
  }

  function signOut() {
    tokenStorage.clear()
    queryClient.clear()
    navigate('/login', { replace: true })
  }

  return { signIn, signOut }
}
