import type { PantryItem } from '@/types/api'

/** ISO date `days` from today (local time), like the backend's date fields. */
export function isoInDays(days: number, from: Date = new Date()): string {
  const d = new Date(from.getFullYear(), from.getMonth(), from.getDate() + days)
  const mm = String(d.getMonth() + 1).padStart(2, '0')
  const dd = String(d.getDate()).padStart(2, '0')
  return `${d.getFullYear()}-${mm}-${dd}`
}

type Seed = Omit<PantryItem, 'id' | 'expiry'> & { inDays: number | null }

// A realistic Egyptian kitchen, in base units (g / ml / piece) like the backend stores them.
const SEED: Seed[] = [
  {
    name: 'لبن',
    identity: 'milk',
    unit: 'ml',
    quantity: 1000,
    status: 'verified',
    inDays: 1,
    low_stock_threshold: null,
  },
  {
    name: 'بيض',
    identity: 'eggs',
    unit: 'piece',
    quantity: 4,
    status: 'verified',
    inDays: 16,
    low_stock_threshold: 6,
  },
  {
    name: 'زبادي',
    identity: 'yogurt',
    unit: 'piece',
    quantity: 2,
    status: 'verified',
    inDays: -2,
    low_stock_threshold: null,
  },
  {
    name: 'جبنة بيضا',
    identity: 'cheese_generic',
    unit: 'g',
    quantity: 250,
    status: 'verified',
    inDays: 3,
    low_stock_threshold: null,
  },
  {
    name: 'رز',
    identity: 'rice',
    unit: 'g',
    quantity: 2000,
    status: 'verified',
    inDays: 60,
    low_stock_threshold: 500,
  },
  {
    name: 'فراخ',
    identity: 'chicken',
    unit: 'g',
    quantity: 1500,
    status: 'verified',
    inDays: 90,
    low_stock_threshold: null,
  },
  {
    name: 'طماطم',
    identity: 'tomato',
    unit: 'g',
    quantity: 1000,
    status: 'verified',
    inDays: 5,
    low_stock_threshold: null,
  },
  {
    name: 'عدس أصفر',
    identity: 'lentils',
    unit: 'g',
    quantity: 300,
    status: 'verified',
    inDays: 120,
    low_stock_threshold: 500,
  },
  {
    name: 'زيت',
    identity: 'oil',
    unit: 'ml',
    quantity: 400,
    status: 'verified',
    inDays: 200,
    low_stock_threshold: 500,
  },
  {
    name: 'بصل',
    identity: 'onion',
    unit: 'g',
    quantity: 1500,
    status: 'estimated',
    inDays: 25,
    low_stock_threshold: null,
  },
]

export function seedPantry(today: Date = new Date()): PantryItem[] {
  return SEED.map(({ inDays, ...item }, i) => ({
    ...item,
    id: i + 1,
    expiry: inDays === null ? null : isoInDays(inDays, today),
  }))
}
