import { describe, expect, it } from 'vitest'
import type { PantryItem } from '@/types/api'
import { buildPantryAlerts } from './pantryAlerts'

const item = (id: number, name: string, expiry: string | null): PantryItem => ({
  id,
  name,
  identity: name,
  unit: 'g',
  quantity: 100,
  status: 'verified',
  expiry,
  low_stock_threshold: 200,
})

describe('buildPantryAlerts', () => {
  const today = new Date(2026, 11, 2)
  const yogurt = item(1, 'زبادي', '2026-11-30')
  const milk = item(2, 'لبن', '2026-12-03')
  const oil = item(3, 'زيت', null)

  it('orders expired, then expiring, then low stock, with days to expiry', () => {
    const alerts = buildPantryAlerts(
      { expired: [yogurt], expiring_soon: [milk], within_days: 3 },
      [oil],
      today,
    )
    expect(alerts.map((a) => [a.item.name, a.kind, a.days])).toEqual([
      ['زبادي', 'expired', -2],
      ['لبن', 'expiring', 1],
      ['زيت', 'low', null],
    ])
  })

  it('lists an item once even when it is expiring and low', () => {
    const alerts = buildPantryAlerts(
      { expired: [], expiring_soon: [milk], within_days: 3 },
      [milk],
      today,
    )
    expect(alerts).toHaveLength(1)
    expect(alerts[0]?.kind).toBe('expiring')
  })

  it('handles missing data', () => {
    expect(buildPantryAlerts(undefined, undefined, today)).toEqual([])
  })
})
