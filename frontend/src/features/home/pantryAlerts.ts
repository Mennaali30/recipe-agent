import type { PantryExpiringOut, PantryItem } from '@/types/api'
import { daysUntil } from '@/lib/format'

export type AlertKind = 'expired' | 'expiring' | 'low'

export interface PantryAlert {
  item: PantryItem
  kind: AlertKind
  /** days to expiry, for expired / expiring */
  days: number | null
}

/**
 * One list for the home card: expired first, then expiring soonest, then low stock.
 * An item that is both expiring and low appears once (as expiring).
 */
export function buildPantryAlerts(
  expiring: PantryExpiringOut | undefined,
  lowStock: PantryItem[] | undefined,
  today: Date = new Date(),
): PantryAlert[] {
  const out: PantryAlert[] = []
  const seen = new Set<number>()
  const add = (item: PantryItem, kind: AlertKind) => {
    if (seen.has(item.id)) return
    seen.add(item.id)
    out.push({ item, kind, days: item.expiry ? daysUntil(item.expiry, today) : null })
  }
  expiring?.expired.forEach((i) => add(i, 'expired'))
  expiring?.expiring_soon.forEach((i) => add(i, 'expiring'))
  lowStock?.forEach((i) => add(i, 'low'))
  return out
}
