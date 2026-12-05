import { apiRequest } from '@/lib/api'
import type { AllergiesOut, DeletedOut, HistoryOut, ProfileUpdate, ProfileView } from '@/types/api'

const base = (userId: string) => `/users/${encodeURIComponent(userId)}`

/** Profile, saved allergies and chat history (backend: api/server.py). Own user only. */
export const profileApi = {
  get: (userId: string, signal?: AbortSignal) =>
    apiRequest<ProfileView>(`${base(userId)}/profile`, { signal }),
  update: (userId: string, body: ProfileUpdate) =>
    apiRequest<ProfileView>(`${base(userId)}/profile`, { method: 'PUT', body }),
  remove: (userId: string) =>
    apiRequest<DeletedOut>(`${base(userId)}/profile`, { method: 'DELETE' }),
  addAllergies: (userId: string, items: string[]) =>
    apiRequest<AllergiesOut>(`${base(userId)}/allergies`, { method: 'POST', body: { items } }),
  clearAllergies: (userId: string) =>
    apiRequest<AllergiesOut>(`${base(userId)}/allergies`, { method: 'DELETE' }),
  history: (userId: string, limit = 20, signal?: AbortSignal) =>
    apiRequest<HistoryOut>(`${base(userId)}/history`, { query: { limit }, signal }),
  clearHistory: (userId: string) =>
    apiRequest<DeletedOut>(`${base(userId)}/history`, { method: 'DELETE' }),
}
