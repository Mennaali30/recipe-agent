import { useMutation, useQueryClient } from '@tanstack/react-query'
import type { ProfileUpdate, ProfileView } from '@/types/api'
import { profileApi } from '../api/profileApi'
import { profileKeys } from '../api/queries'

/** Mutation key of "reset preferences", so the page can re-seed its form after one. */
export const resetKey = (userId: string) => ['profile', userId, 'reset'] as const

/**
 * Everything that changes the profile. The profile cache is updated from each answer, and the
 * recipe / plan caches are dropped when allergies change (the server applies them to results).
 */
export function useProfileActions(userId: string) {
  const queryClient = useQueryClient()
  const key = profileKeys.detail(userId)
  const setAllergies = (allergies: string[]) =>
    queryClient.setQueryData<ProfileView>(key, (p) => (p ? { ...p, allergies } : p))
  const allergiesChanged = (allergies: string[]) => {
    setAllergies(allergies)
    void queryClient.invalidateQueries({ queryKey: ['recipes'] })
  }

  const update = useMutation({
    mutationFn: (patch: ProfileUpdate) => profileApi.update(userId, patch),
    onSuccess: (profile) => queryClient.setQueryData(key, profile),
  })

  const addAllergies = useMutation({
    mutationFn: (items: string[]) => profileApi.addAllergies(userId, items),
    onSuccess: (out) => allergiesChanged(out.allergies),
  })

  /** The API can only add or clear all, so removing one = clear, then add the rest back. */
  const removeAllergy = useMutation({
    mutationFn: async ({ remove, current }: { remove: string; current: string[] }) => {
      const rest = current.filter((a) => a !== remove)
      await profileApi.clearAllergies(userId)
      return rest.length ? profileApi.addAllergies(userId, rest) : { allergies: [] }
    },
    onSuccess: (out) => allergiesChanged(out.allergies),
    // if the second call failed after the clear, show what the server really has
    onError: () => void queryClient.invalidateQueries({ queryKey: key }),
  })

  const clearHistory = useMutation({
    mutationFn: () => profileApi.clearHistory(userId),
    onSuccess: () => queryClient.setQueryData(['chat', 'history', userId], []),
  })

  const resetProfile = useMutation({
    mutationKey: resetKey(userId),
    mutationFn: () => profileApi.remove(userId),
    // returned, so the mutation only succeeds once the fresh (blank) profile is in the cache
    onSuccess: () => queryClient.invalidateQueries({ queryKey: key }),
  })

  return { update, addAllergies, removeAllergy, clearHistory, resetProfile }
}
