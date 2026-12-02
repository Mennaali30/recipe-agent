/**
 * Units the backend accepts (services/units.py UNIT_ALIASES). It stores everything in a base
 * unit: g, ml, or a count (piece, clove, head, can). kg -> g and l -> ml are exact.
 */
export const UNIT_OPTIONS = [
  { value: 'kg', label: 'كيلو' },
  { value: 'g', label: 'جرام' },
  { value: 'l', label: 'لتر' },
  { value: 'ml', label: 'مل' },
  { value: 'piece', label: 'حبة' },
  { value: 'can', label: 'علبة' },
  { value: 'head', label: 'راس' },
  { value: 'clove', label: 'فص' },
  { value: 'cup', label: 'كوباية' },
  { value: 'tbsp', label: 'معلقة كبيرة' },
  { value: 'tsp', label: 'معلقة صغيرة' },
] as const

export type UnitValue = (typeof UNIT_OPTIONS)[number]['value']

const FACTOR: Partial<Record<string, number>> = {
  kg: 1000,
  l: 1000,
  g: 1,
  ml: 1,
  piece: 1,
  can: 1,
  head: 1,
  clove: 1,
}

/**
 * The low-stock threshold is stored in the item's BASE unit, so "1 كيلو" must be sent as 1000.
 * Returns null for cup / spoon units, whose base amount depends on the ingredient.
 */
export function thresholdInBase(value: number, unit: string): number | null {
  const f = FACTOR[unit]
  return f === undefined ? null : value * f
}

/** Units that make sense for using / setting an item stored in `baseUnit`. */
export function unitsForBase(baseUnit: string): { value: string; label: string }[] {
  const pick = (values: string[]) => UNIT_OPTIONS.filter((u) => values.includes(u.value))
  if (baseUnit === 'g') return pick(['g', 'kg', 'piece', 'cup', 'tbsp', 'tsp'])
  if (baseUnit === 'ml') return pick(['ml', 'l', 'cup', 'tbsp', 'tsp'])
  return pick([baseUnit])
}
