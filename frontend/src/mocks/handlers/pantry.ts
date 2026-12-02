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

// ---- writes: same behaviour as the real backend (checked on the running server) ----

const IDENTITIES: [RegExp, string][] = [
  [/بيض|egg/, 'eggs'],
  [/لبن|حليب|milk/, 'milk'],
  [/رز|أرز|rice/, 'rice'],
  [/فراخ|chicken/, 'chicken'],
  [/طماطم|tomato/, 'tomato'],
  [/زبادي|yogurt/, 'yogurt'],
  [/عدس|lentil/, 'lentils'],
  [/زيت|oil/, 'oil'],
]
function identityOf(name: string): string {
  return IDENTITIES.find(([re]) => re.test(name))?.[1] ?? `name:${name.trim()}`
}

/** kg -> g, l -> ml, eggs counted in pieces -> 55 g each; count units stay. */
function toBase(name: string, quantity: number, unit: string | null | undefined) {
  const u = unit ?? 'piece'
  if (identityOf(name) === 'eggs' && u === 'piece')
    return { value: quantity * 55, unit: 'g', status: 'estimated' as const }
  if (u === 'kg') return { value: quantity * 1000, unit: 'g', status: 'verified' as const }
  if (u === 'l') return { value: quantity * 1000, unit: 'ml', status: 'verified' as const }
  if (['g', 'ml', 'piece', 'can', 'head', 'clove'].includes(u))
    return { value: quantity, unit: u, status: 'verified' as const }
  return null // unknown unit
}

type Entry = {
  name: string
  quantity?: number | null
  unit?: string | null
  expiry?: string | null
  low_stock_threshold?: number | null
}
let nextId = 1000
const find = (items: PantryItem[], name: string) =>
  items.find((i) => i.name === name.trim() || i.identity === identityOf(name))

export const pantryWriteHandlers = [
  http.post(api('/pantry/items'), async ({ request }) => {
    await delay()
    const uid = bearerUser(request)
    if (!uid) return apiError(401, 'unauthorized', 'login required')
    const { items } = (await request.json()) as { items: Entry[] }
    const out: PantryItem[] = []
    for (const e of items) {
      if (!e.quantity) return apiError(422, 'invalid_request', `quantity of ${e.name} is missing`)
      const m = toBase(e.name, e.quantity, e.unit)
      if (!m) return apiError(422, 'invalid_request', `unknown unit: '${e.unit}'`)
      const list = pantryOf(uid)
      let row = find(list, e.name)
      if (!row) {
        row = {
          id: nextId++,
          name: e.name.trim(),
          identity: identityOf(e.name),
          unit: m.unit,
          quantity: 0,
          status: m.status,
          expiry: e.expiry ?? null,
          low_stock_threshold: e.low_stock_threshold ?? null,
        }
        list.push(row)
      } else if (e.expiry && (!row.expiry || e.expiry < row.expiry)) {
        row.expiry = e.expiry // keeps the earliest expiry
      }
      row.quantity += m.value
      out.push({ ...row })
    }
    return HttpResponse.json(out)
  }),

  http.post(api('/pantry/use'), async ({ request }) => {
    await delay()
    const uid = bearerUser(request)
    if (!uid) return apiError(401, 'unauthorized', 'login required')
    const { items } = (await request.json()) as { items: Entry[] }
    const out: PantryItem[] = []
    for (const e of items) {
      const row = find(pantryOf(uid), e.name)
      const m = toBase(e.name, e.quantity ?? 0, e.unit)
      if (!m) return apiError(422, 'invalid_request', `unknown unit: '${e.unit}'`)
      if (!row || row.quantity < m.value)
        return apiError(
          409,
          'conflict',
          `not enough ${e.name}: have ${row?.quantity ?? 0} ${m.unit}, need ${m.value} ${m.unit}`,
        )
      row.quantity -= m.value
      out.push({ ...row })
    }
    return HttpResponse.json(out)
  }),

  http.put(api('/pantry/items'), async ({ request }) => {
    await delay()
    const uid = bearerUser(request)
    if (!uid) return apiError(401, 'unauthorized', 'login required')
    const { items } = (await request.json()) as { items: Entry[] }
    const out: PantryItem[] = []
    for (const e of items) {
      const row = find(pantryOf(uid), e.name)
      const m = toBase(e.name, e.quantity ?? 0, e.unit)
      if (!row) return apiError(404, 'not_found', `${e.name} is not in the pantry`)
      if (!m) return apiError(422, 'invalid_request', `unknown unit: '${e.unit}'`)
      row.quantity = m.value
      out.push({ ...row })
    }
    return HttpResponse.json(out)
  }),

  http.post(api('/pantry/discard'), async ({ request }) => {
    await delay()
    const uid = bearerUser(request)
    if (!uid) return apiError(401, 'unauthorized', 'login required')
    const { items } = (await request.json()) as { items: Entry[] }
    const rows = items.map((e) => find(pantryOf(uid), e.name))
    if (rows.some((r) => !r || r.quantity <= 0))
      return apiError(404, 'not_found', `${items[0]?.name} is not in the pantry`)
    return HttpResponse.json(
      rows.map((r) => ({ ...(r as PantryItem), quantity: ((r as PantryItem).quantity = 0) })),
    )
  }),
]
