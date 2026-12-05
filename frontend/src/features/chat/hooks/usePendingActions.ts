import { useMutation, useQueryClient } from '@tanstack/react-query'
import { isApiError } from '@/lib/api'
import type { PendingAction } from '@/types/api'
import { chatApi } from '../api/chatApi'
import { chatKeys } from '../api/queries'

/** Queries an approved action may have changed (pantry stock, saved allergies, profile). */
const AFFECTED = [['pantry'], ['profile']] as const

/**
 * "Yes / no" buttons for an action the assistant staged.
 * On "yes" the server runs exactly the saved action; the caches it touched are refreshed.
 * @param onResult  note to show in the chat afterwards
 */
export function usePendingActions(userId: string | undefined, onResult: (note: string) => void) {
  const queryClient = useQueryClient()
  const pendingKey = chatKeys.pending(userId ?? '')

  const clearPending = () => queryClient.setQueryData<PendingAction | null>(pendingKey, null)

  const confirm = useMutation({
    mutationFn: (_action: PendingAction) => chatApi.confirm(),
    onSuccess: (_out, action) => {
      clearPending()
      onResult(`تمام، اتنفذ: ${action.summary_ar}`)
      AFFECTED.forEach((key) => void queryClient.invalidateQueries({ queryKey: key }))
    },
    onError: (error) => {
      if (isApiError(error) && error.status === 404) {
        clearPending()
        onResult('الطلب ده انتهى وقته (بيفضل 10 دقايق بس). اطلبه تاني لو لسه عايزه.')
      }
    },
  })

  const cancel = useMutation({
    mutationFn: () => chatApi.cancel(),
    onSuccess: () => {
      clearPending()
      onResult('تمام، لغيت الطلب ومفيش حاجة اتغيرت.')
    },
  })

  return { confirm, cancel }
}
