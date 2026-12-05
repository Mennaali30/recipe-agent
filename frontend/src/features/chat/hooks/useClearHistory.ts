import { useMutation, useQueryClient } from '@tanstack/react-query'
import { profileApi } from '@/features/profile'
import type { ChatMessage } from '../types'
import { chatKeys } from '../api/queries'

/** Deletes the whole conversation on the server (DELETE /users/{id}/history). */
export function useClearHistory(userId: string | undefined) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: () => profileApi.clearHistory(userId ?? ''),
    onSuccess: () => {
      queryClient.setQueryData<ChatMessage[]>(chatKeys.history(userId ?? ''), [])
    },
  })
}
