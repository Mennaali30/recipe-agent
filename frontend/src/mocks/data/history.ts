import type { HistoryEntry, PendingAction } from '@/types/api'

/** Chat history per user, as the backend supervisor saves it (user + assistant per turn). */
const histories = new Map<string, HistoryEntry[]>()
let nextId = 1

export function historyOf(userId: string): HistoryEntry[] {
  return histories.get(userId) ?? []
}

export function addHistory(userId: string, role: HistoryEntry['role'], text: string) {
  histories.set(userId, [...historyOf(userId), { id: nextId++, role, text, agent: 'mock' }])
}

export function clearHistoryOf(userId: string): number {
  const n = historyOf(userId).length
  histories.delete(userId)
  return n
}

/** One pending action per user, expiring after 10 minutes (services/approvals.py). */
export interface MockPending extends PendingAction {
  expiresAt: number
  run: () => void
}
const pendings = new Map<string, MockPending>()
export const PENDING_TTL_MS = 10 * 60 * 1000

export function stagePending(userId: string, pending: Omit<MockPending, 'expiresAt'>) {
  pendings.set(userId, { ...pending, expiresAt: Date.now() + PENDING_TTL_MS })
}

export function peekPending(userId: string): MockPending | null {
  const p = pendings.get(userId)
  if (!p) return null
  if (p.expiresAt < Date.now()) {
    pendings.delete(userId)
    return null
  }
  return p
}

/** Removes and returns the live pending action (null if none or expired). */
export function takePending(userId: string): MockPending | null {
  const p = peekPending(userId)
  pendings.delete(userId)
  return p
}

export function resetChatStores() {
  histories.clear()
  pendings.clear()
  nextId = 1
}
