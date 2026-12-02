import { describe, expect, it } from 'vitest'
import type { PantryItem } from '@/types/api'
import { displayQuantity, eggCount } from './display'
import { groupItems } from './groupItems'
import { countByState, itemStatus } from './status'
import { thresholdInBase, unitsForBase } from './units'
import { zoneOf } from './zones'

const item = (over: Partial<PantryItem>): PantryItem => ({
  id: 1,
  name: 'x',
  identity: 'x',
  unit: 'g',
  quantity: 100,
  status: 'verified',
  expiry: null,
  low_stock_threshold: null,
  ...over,
})
const today = new Date(2026, 11, 2)

describe('zones', () => {
  it('places items like a real kitchen', () => {
    expect(zoneOf('chicken', 'فراخ')).toBe('freezer')
    expect(zoneOf('milk', 'لبن')).toBe('door')
    expect(zoneOf('tomato', 'طماطم')).toBe('crisper')
    expect(zoneOf('tomato_paste_sauce', 'صلصة')).toBe('cupboard')
    expect(zoneOf('spices_black_pepper', 'فلفل أسود')).toBe('cupboard')
    expect(zoneOf('rice', 'رز')).toBe('cupboard')
    expect(zoneOf('yogurt', 'زبادي')).toBe('shelf')
    expect(zoneOf('name:حاجه غريبه', 'حاجة غريبة')).toBe('shelf')
  })

  it('puts eggs in the tray and splits the shelf items over two shelves', () => {
    const g = groupItems([
      item({ id: 1, identity: 'eggs', name: 'بيض' }),
      item({ id: 2, identity: 'yogurt', name: 'زبادي' }),
      item({ id: 3, identity: 'cheese_generic', name: 'جبنة' }),
    ])
    expect(g.eggs?.id).toBe(1)
    expect(g.shelves[0].map((i) => i.id)).toEqual([2])
    expect(g.shelves[1].map((i) => i.id)).toEqual([3])
  })
})

describe('status', () => {
  it('ranks expiry before low stock', () => {
    expect(itemStatus(item({ expiry: '2026-11-30' }), today).state).toBe('expired')
    expect(itemStatus(item({ expiry: '2026-12-04' }), today).state).toBe('expiring')
    const both = itemStatus(
      item({ expiry: '2026-12-03', quantity: 1, low_stock_threshold: 5 }),
      today,
    )
    expect(both).toMatchObject({ state: 'expiring', low: true })
    expect(itemStatus(item({ quantity: 1, low_stock_threshold: 5 }), today).state).toBe('low')
    expect(itemStatus(item({ expiry: '2027-01-30' }), today).state).toBe('ok')
  })

  it('counts what needs attention', () => {
    const counts = countByState(
      [
        item({ expiry: '2026-11-30' }),
        item({ expiry: '2026-12-03', quantity: 1, low_stock_threshold: 5 }),
      ],
      today,
    )
    expect(counts).toEqual({ expired: 1, expiring: 1, low: 1 })
  })
})

describe('display and units', () => {
  it('shows eggs as a count even though the backend stores grams', () => {
    const eggs = item({
      identity: 'eggs',
      name: 'بيض',
      unit: 'g',
      quantity: 220,
      status: 'estimated',
    })
    expect(eggCount(eggs)).toBe(4)
    expect(displayQuantity(eggs)).toBe('≈ 4 بيضات')
    expect(displayQuantity(item({ quantity: 1500 }))).toBe('1.5 كجم')
    // the backend stores milk in grams (density): shown in litres
    expect(displayQuantity(item({ identity: 'milk', name: 'لبن', quantity: 1030 }))).toBe('≈ 1 لتر')
    expect(displayQuantity(item({ quantity: 190, status: 'estimated' }))).toBe('≈ 190 جم')
  })

  it('converts the low-stock level to the base unit', () => {
    expect(thresholdInBase(1, 'kg')).toBe(1000)
    expect(thresholdInBase(500, 'ml')).toBe(500)
    expect(thresholdInBase(2, 'cup')).toBeNull()
    expect(unitsForBase('ml').map((u) => u.value)).toContain('l')
  })
})
