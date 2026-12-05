import type { PantryItem } from '@/types/api'
import { daysUntil } from '@/lib/format'

/** Same window as the home alerts and GET /pantry/expiring (default 3 days). */
export const EXPIRING_DAYS = 3

export type ItemState = 'expired' | 'expiring' | 'low' | 'ok'

export interface ItemStatus {
  state: ItemState
  /** days to expiry (negative = expired), null = no expiry date */
  days: number | null
  /** at or below its low-stock threshold (can be true together with an expiry state) */
  low: boolean
}

/** Expiry first (it matters more for safety), then low stock. */
export function itemStatus(item: PantryItem, today: Date = new Date()): ItemStatus {
  const days = item.expiry ? daysUntil(item.expiry, today) : null
  const low = item.low_stock_threshold != null && item.quantity <= item.low_stock_threshold
  let state: ItemState = 'ok'
  if (days != null && days < 0) state = 'expired'
  else if (days != null && days <= EXPIRING_DAYS) state = 'expiring'
  else if (low) state = 'low'
  return { state, days, low }
}

export const STATE_LABEL: Record<ItemState, string> = {
  expired: 'منتهي',
  expiring: 'قرب ينتهي',
  low: 'قرب يخلص',
  ok: 'تمام',
}

export const STATE_TONE = {
  expired: 'bad',
  expiring: 'warn',
  low: 'missing',
  ok: 'ok',
} as const

export function countByState(items: PantryItem[], today: Date = new Date()) {
  const counts = { expired: 0, expiring: 0, low: 0 }
  for (const item of items) {
    const s = itemStatus(item, today)
    if (s.state === 'expired') counts.expired += 1
    else if (s.state === 'expiring') counts.expiring += 1
    if (s.low) counts.low += 1
  }
  return counts
}
