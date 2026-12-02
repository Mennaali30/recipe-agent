import { useQuery } from '@tanstack/react-query'
import { profileApi } from './profileApi'

export const profileKeys = {
  all: ['profile'] as const,
  detail: (userId: string) => [...profileKeys.all, userId] as const,
}

/** The user's profile, including saved allergies (`allergies: null` = could not be read). */
export function useProfileQuery(userId: string | undefined) {
  return useQuery({
    queryKey: profileKeys.detail(userId ?? ''),
    queryFn: ({ signal }) => profileApi.get(userId ?? '', signal),
    enabled: Boolean(userId),
    staleTime: 60_000,
  })
}
