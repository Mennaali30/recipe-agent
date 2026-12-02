import { useQuery } from '@tanstack/react-query'
import { profileApi } from '@/features/profile'
import type { ChatMessage } from '../types'
import { chatApi } from './chatApi'

/** How many past messages to load when the chat opens (backend max is 200). */
export const HISTORY_LIMIT = 60

export const chatKeys = {
  all: ['chat'] as const,
  history: (userId: string) => [...chatKeys.all, 'history', userId] as const,
  pending: (userId: string) => [...chatKeys.all, 'pending', userId] as const,
}

/**
 * The conversation, oldest first. After the first load this cache is the source of truth:
 * new messages are appended to it, so it is never refetched behind the user's back.
 */
export function useChatHistory(userId: string | undefined) {
  return useQuery<ChatMessage[]>({
    queryKey: chatKeys.history(userId ?? ''),
    queryFn: async ({ signal }) =>
      (await profileApi.history(userId ?? '', HISTORY_LIMIT, signal)).messages,
    enabled: Boolean(userId),
    staleTime: Infinity,
  })
}

/** The action waiting for "yes / no", if any (expires after 10 minutes on the server). */
export function usePendingAction(userId: string | undefined) {
  return useQuery({
    queryKey: chatKeys.pending(userId ?? ''),
    queryFn: async ({ signal }) => (await chatApi.pending(signal)).pending,
    enabled: Boolean(userId),
    staleTime: 0,
  })
}
