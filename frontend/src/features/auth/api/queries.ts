import { useQuery } from '@tanstack/react-query'
import { authApi } from './authApi'

export const authKeys = {
  all: ['auth'] as const,
  me: () => [...authKeys.all, 'me'] as const,
  verify: (token: string) => [...authKeys.all, 'verify', token] as const,
}

/** The logged-in account (GET /auth/me). Only runs when there is a token. */
export function useMeQuery(hasToken: boolean) {
  return useQuery({
    queryKey: authKeys.me(),
    queryFn: ({ signal }) => authApi.me(signal),
    enabled: hasToken,
    staleTime: 5 * 60_000,
    retry: false,
  })
}

/**
 * Confirms an email from its link. A query (not a mutation) so React StrictMode's double
 * mount sends only one request: the link may work only once.
 */
export function useVerifyEmailQuery(token: string | null) {
  return useQuery({
    queryKey: authKeys.verify(token ?? ''),
    queryFn: () => authApi.verifyEmail({ token: token ?? '' }),
    enabled: Boolean(token),
    staleTime: Infinity,
    gcTime: Infinity,
    retry: false,
  })
}
