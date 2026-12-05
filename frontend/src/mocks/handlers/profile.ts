import { delay, http, HttpResponse } from 'msw'
import type { AllergiesIn, HistoryOut, ProfileUpdate, ProfileView } from '@/types/api'
import { clearHistoryOf, historyOf } from '../data/history'
import { api, apiError, bearerUser } from '../utils'

const profiles = new Map<string, ProfileView>()

function blank(userId: string): ProfileView {
  return {
    user_id: userId,
    exists: false,
    mode: 'household',
    family_size: null,
    favorite_cuisines: [],
    disliked_ingredients: [],
    diet: [],
    max_minutes: null,
    budget_egp: null,
    budget_period: null,
    business_name: null,
    business_type: null,
    currency: 'EGP',
    allergies: [],
    allergies_error: false,
  }
}

function profileOf(userId: string): ProfileView {
  let p = profiles.get(userId)
  if (!p) {
    p = blank(userId)
    // the demo account has a saved allergy, so the home page shows one
    if (userId === 'u_demo000001') p = { ...p, exists: true, family_size: 4, allergies: ['peanut'] }
    profiles.set(userId, p)
  }
  return p
}

export function resetProfiles() {
  profiles.clear()
}

/** Saved allergies (the chat mock applies them, like the backend does). */
export function allergiesOf(userId: string): string[] {
  return profileOf(userId).allergies ?? []
}

export function clearAllergiesOf(userId: string) {
  profiles.set(userId, { ...profileOf(userId), allergies: [] })
}

/** server.who(): with login required, another user's id is 403. */
function owner(request: Request, pathId: string | readonly string[] | undefined) {
  const uid = bearerUser(request)
  if (!uid) return { error: apiError(401, 'unauthorized', 'login required') }
  if (pathId !== uid) return { error: apiError(403, 'forbidden', 'this is not your account') }
  return { uid }
}

export const profileHandlers = [
  http.get(api('/users/:userId/profile'), async ({ request, params }) => {
    await delay()
    const o = owner(request, params.userId)
    return o.error ?? HttpResponse.json(profileOf(o.uid))
  }),

  http.put(api('/users/:userId/profile'), async ({ request, params }) => {
    await delay()
    const o = owner(request, params.userId)
    if (o.error) return o.error
    const patch = (await request.json()) as ProfileUpdate
    const next = { ...profileOf(o.uid), ...patch, exists: true }
    profiles.set(o.uid, next)
    return HttpResponse.json(next)
  }),

  // deletes the preferences row only; allergies live in their own store and stay
  http.delete(api('/users/:userId/profile'), async ({ request, params }) => {
    await delay()
    const o = owner(request, params.userId)
    if (o.error) return o.error
    const p = profileOf(o.uid)
    profiles.set(o.uid, { ...blank(o.uid), allergies: p.allergies })
    return HttpResponse.json({ deleted: p.exists })
  }),

  http.post(api('/users/:userId/allergies'), async ({ request, params }) => {
    await delay()
    const o = owner(request, params.userId)
    if (o.error) return o.error
    const { items } = (await request.json()) as AllergiesIn
    const p = profileOf(o.uid)
    const allergies = [
      ...new Set([...(p.allergies ?? []), ...items.map((i) => i.trim().toLowerCase())]),
    ]
    profiles.set(o.uid, { ...p, allergies })
    return HttpResponse.json({ allergies })
  }),

  http.delete(api('/users/:userId/allergies'), async ({ request, params }) => {
    await delay()
    const o = owner(request, params.userId)
    if (o.error) return o.error
    profiles.set(o.uid, { ...profileOf(o.uid), allergies: [] })
    return HttpResponse.json({ allergies: [] })
  }),

  http.get(api('/users/:userId/history'), async ({ request, params }) => {
    await delay()
    const o = owner(request, params.userId)
    if (o.error) return o.error
    // last `limit` entries, oldest first (HistoryService.recent)
    const limit = Number(new URL(request.url).searchParams.get('limit') ?? 20)
    const out: HistoryOut = { messages: historyOf(o.uid).slice(-limit) }
    return HttpResponse.json(out)
  }),

  http.delete(api('/users/:userId/history'), async ({ request, params }) => {
    await delay()
    const o = owner(request, params.userId)
    if (o.error) return o.error
    return HttpResponse.json({ deleted: clearHistoryOf(o.uid) })
  }),
]
