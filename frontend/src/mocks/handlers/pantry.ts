import { delay, http, HttpResponse } from 'msw'
import type { PantryExpiringOut, PantryItem } from '@/types/api'
import { isoInDays, seedPantry } from '../data/pantry'
import { api, apiError, bearerUser } from '../utils'

// One pantry per user, kept in memory (a reload starts from the seed again).
const pantries = new Map<string, PantryItem[]>()

export function pantryOf(userId: string): PantryItem[] {
  let items = pantries.get(userId)
  if (!items) {
    items = seedPantry()
    pantries.set(userId, items)
  }
  return items
}

export function resetPantries() {
  pantries.clear()
}

const inStock = (items: PantryItem[]) => items.filter((i) => i.quantity > 0)
const byName = (a: PantryItem, b: PantryItem) => a.name.localeCompare(b.name, 'ar')
const byExpiry = (a: PantryItem, b: PantryItem) => (a.expiry ?? '').localeCompare(b.expiry ?? '')

export const pantryHandlers = [
  http.get(api('/pantry'), async ({ request }) => {
    await delay()
    const uid = bearerUser(request)
    if (!uid) return apiError(401, 'unauthorized', 'login required')
    return HttpResponse.json(inStock(pantryOf(uid)).sort(byName))
  }),

  http.get(api('/pantry/expiring'), async ({ request }) => {
    await delay()
    const uid = bearerUser(request)
    if (!uid) return apiError(401, 'unauthorized', 'login required')
    const within = Number(new URL(request.url).searchParams.get('within_days') ?? 3)
    const today = isoInDays(0)
    const end = isoInDays(within)
    const dated = inStock(pantryOf(uid)).filter((i) => i.expiry)
    const out: PantryExpiringOut = {
      expired: dated.filter((i) => (i.expiry ?? '') < today).sort(byExpiry),
      expiring_soon: dated
        .filter((i) => (i.expiry ?? '') >= today && (i.expiry ?? '') <= end)
        .sort(byExpiry),
      within_days: within,
    }
    return HttpResponse.json(out)
  }),

  http.get(api('/pantry/low-stock'), async ({ request }) => {
    await delay()
    const uid = bearerUser(request)
    if (!uid) return apiError(401, 'unauthorized', 'login required')
    const low = pantryOf(uid).filter(
      (i) => i.low_stock_threshold !== null && i.quantity <= i.low_stock_threshold,
    )
    return HttpResponse.json(low.sort(byName))
  }),
]
