import { apiRequest } from '@/lib/api'
import type { ChatOut, PendingCancelOut, PendingConfirmOut, PendingOut } from '@/types/api'

/** Backend limit for one message (server.ChatIn). */
export const MAX_MESSAGE_LENGTH = 4000

/**
 * Chat with the supervisor agent (Gemini) and the "confirm first" step for sensitive actions.
 * The backend saves every message and answer to the user's history by itself.
 */
export const chatApi = {
  send: (message: string, signal?: AbortSignal) =>
    apiRequest<ChatOut>('/chat', { method: 'POST', body: { message }, signal }),
  pending: (signal?: AbortSignal) => apiRequest<PendingOut>('/pending', { signal }),
  confirm: () => apiRequest<PendingConfirmOut>('/pending/confirm', { method: 'POST' }),
  cancel: () => apiRequest<PendingCancelOut>('/pending/cancel', { method: 'POST' }),
}
