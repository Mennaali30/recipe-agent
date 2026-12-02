import type { HistoryEntry } from '@/types/api'

/** A message on screen: a saved history entry, or the user's message while it is being sent. */
export interface ChatMessage extends HistoryEntry {
  /** shown right away, before the server answers (useOptimistic) */
  optimistic?: boolean
  /**
   * Same key on the optimistic copy and on the saved entry, so the optimistic copy disappears
   * the moment the saved one is in the cache (never two copies on screen).
   */
  clientKey?: string
}

/** A message the server did not answer (quota, busy, offline). Kept so it can be resent. */
export interface FailedMessage {
  text: string
  error: unknown
}

let localId = 0
/** Ids for messages added on the client (negative, so they never clash with server ids). */
export function nextLocalId(): number {
  localId -= 1
  return localId
}

let keySeq = 0
export function nextClientKey(): string {
  keySeq += 1
  return `c${Date.now()}-${keySeq}`
}
