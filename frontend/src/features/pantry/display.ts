import type { PantryItem } from '@/types/api'
import { formatQuantity } from '@/lib/format'
import { isEggs } from './zones'

/** The backend stores eggs in grams (about 55 g each, services/units.py), so 4 eggs = 220 g. */
export const EGG_GRAMS = 55

/** Approximate number of eggs for an eggs item stored in grams, else null. */
export function eggCount(item: PantryItem): number | null {
  if (!isEggs(item.identity, item.name)) return null
  if (item.unit === 'piece') return Math.round(item.quantity)
  if (item.unit === 'g') return Math.round(item.quantity / EGG_GRAMS)
  return null
}

/** Liquids the backend may store in grams (via density): shown in litres / ml (1 g ≈ 1 ml). */
const LIQUIDS = /\b(milk|juice|water)\b|لبن|حليب|عصير|مية|مياه/

/** Quantity as people say it: "≈ 4 بيضات" for eggs, "1.5 كجم", "2 علبة"... */
export function displayQuantity(item: PantryItem): string {
  const eggs = eggCount(item)
  if (eggs !== null) return `≈ ${eggs} ${eggs === 1 ? 'بيضة' : 'بيضات'}`
  const unit =
    item.unit === 'g' && LIQUIDS.test(`${item.identity} ${item.name}`.toLowerCase())
      ? 'ml'
      : item.unit
  const text = formatQuantity(item.quantity, unit)
  // "estimated" = converted from a household unit (cup, piece...): say it is approximate
  return item.status === 'estimated' || unit !== item.unit ? `≈ ${text}` : text
}
