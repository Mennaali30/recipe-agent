import { QueryClient } from '@tanstack/react-query'
import { isApiError, isClientError } from '@/lib/api'

/**
 * Shared TanStack Query client.
 * - 4xx errors are never retried (the same request will fail again).
 * - 429 (Gemini quota) is never retried: every retry would spend more of the free quota.
 */
export function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        refetchOnWindowFocus: false,
        retry: (failureCount, error) => {
          if (isClientError(error)) return false
          if (isApiError(error) && error.status === 503) return failureCount < 1
          return failureCount < 2
        },
      },
      mutations: {
        retry: false,
      },
    },
  })
}
