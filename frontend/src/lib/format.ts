/**
 * Arabic display helpers shared by every feature. Numbers stay in Western digits (1, 2, 3),
 * which is what the rest of the app and the backend use.
 */

const num = new Intl.NumberFormat('en-US', { maximumFractionDigits: 1 })
const money = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 })

/** Arabic name of a base unit from the backend (g, ml, piece, clove, head, can...). */
const UNIT_LABELS: Record<string, string> = {
  g: 'جم',
  kg: 'كجم',
  ml: 'مل',
  l: 'لتر',
  piece: 'حبة',
  clove: 'فص',
  head: 'راس',
  can: 'علبة',
  pack: 'كيس',
  bunch: 'حزمة',
}

/**
 * Pantry quantity in a friendly unit: 2000 g -> "2 كجم", 400 ml -> "400 مل", 4 piece -> "4 حبة".
 * @example formatQuantity(1500, 'g') // "1.5 كجم"
 */
export function formatQuantity(quantity: number, unit: string): string {
  if (unit === 'g' && quantity >= 1000) return `${num.format(quantity / 1000)} ${UNIT_LABELS.kg}`
  if (unit === 'ml' && quantity >= 1000) return `${num.format(quantity / 1000)} ${UNIT_LABELS.l}`
  return `${num.format(quantity)} ${UNIT_LABELS[unit] ?? unit}`
}

/** Whole days from `today` to an ISO date ("2026-12-30"); negative = in the past. */
export function daysUntil(isoDate: string, today: Date = new Date()): number {
  const [y, m, d] = isoDate.split('-').map(Number)
  const target = Date.UTC(y ?? 1970, (m ?? 1) - 1, d ?? 1)
  const start = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate())
  return Math.round((target - start) / 86_400_000)
}

/**
 * Expiry in words.
 * @example formatExpiry(1) // "بكرة"   formatExpiry(-2) // "انتهى من يومين"
 */
export function formatExpiry(days: number): string {
  if (days === 0) return 'بينتهي النهارده'
  if (days === 1) return 'بينتهي بكرة'
  if (days === 2) return 'بينتهي بعد يومين'
  if (days > 2 && days <= 10) return `بينتهي بعد ${days} أيام`
  if (days > 10) return `بينتهي بعد ${days} يوم`
  if (days === -1) return 'انتهى امبارح'
  if (days === -2) return 'انتهى من يومين'
  if (days >= -10) return `انتهى من ${-days} أيام`
  return `انتهى من ${-days} يوم`
}

/** EGP amount or range: formatEgp(55, 70) -> "55 – 70 ج.م" */
export function formatEgp(low: number | null | undefined, high?: number | null): string {
  if (low == null) return '—'
  if (high == null || Math.round(high) === Math.round(low)) return `${money.format(low)} ج.م`
  return `${money.format(low)} – ${money.format(high)} ج.م`
}

/** Greeting by local time of day. */
export function greeting(date: Date = new Date()): string {
  const h = date.getHours()
  if (h < 12) return 'صباح الخير'
  if (h < 18) return 'نهارك سعيد'
  return 'مساء الخير'
}
