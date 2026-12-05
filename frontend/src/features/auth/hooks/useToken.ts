import { useSyncExternalStore } from 'react'
import { tokenStorage } from '@/lib/auth/tokenStorage'

/** The saved login token, live (also updates when another tab logs in or out). */
export function useToken(): string | null {
  return useSyncExternalStore(tokenStorage.subscribe, tokenStorage.get, () => null)
}
