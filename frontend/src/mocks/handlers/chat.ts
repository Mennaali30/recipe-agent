import { delay, http, HttpResponse } from 'msw'
import type { ChatIn, ChatOut, PendingOut } from '@/types/api'
import { allergenLabel } from '@/features/profile'
import { formatQuantity } from '@/lib/format'
import { CLARIFY_ANSWER, dishAnswer, mealPlanAnswer, recipesAnswer } from '../data/chatAnswers'
import { addHistory, peekPending, stagePending, takePending } from '../data/history'
import { api, apiError, bearerUser } from '../utils'
import { pantryOf } from './pantry'
import { allergiesOf, clearAllergiesOf } from './profile'

const INGREDIENT_WORDS = [
  'فراخ',
  'رز',
  'أرز',
  'ثوم',
  'بيض',
  'بطاطس',
  'طماطم',
  'لحمة',
  'عدس',
  'chicken',
  'rice',
  'egg',
]
const YES = /^(أيوه|ايوه|اه|آه|نعم|تمام|اكيد|أكيد|yes|ok)\b/i
const NO = /^(لأ|لا|لاء|الغي|no|cancel)\b/i
const has = (text: string, words: string[]) => words.some((w) => text.includes(w))

/** Mirrors the supervisor: approval first, then routing by what the message asks for. */
function answerFor(uid: string, text: string): string {
  const pending = peekPending(uid)
  if (pending) {
    // the very next message decides: yes runs it, no cancels, anything else drops it
    takePending(uid)
    if (YES.test(text)) {
      pending.run()
      return `تمام، اتنفذ: ${pending.summary_ar}`
    }
    if (NO.test(text)) return 'تمام، لغيت الطلب ومفيش حاجة اتغيرت.'
  }

  if (/(ارمي|ارمى|اشيل|شيل|discard)/.test(text)) {
    const item = pantryOf(uid).find((i) => i.quantity > 0 && text.includes(i.name))
    if (!item) return 'مش لاقي الحاجة دي في مخزنك. قولي اسمها زي ما هو مكتوب في «مطبخي».'
    const summary = `مسح كل الكمية من المخزن: ${item.name} (${formatQuantity(item.quantity, item.unit)})`
    stagePending(uid, {
      tool: 'pantry_discard',
      summary_ar: summary,
      summary_en: `Throw away all the stock of: ${item.identity}`,
      run: () => {
        item.quantity = 0
      },
    })
    return `قبل ما أنفّذ محتاج تأكيدك:\n\n**${summary}**\n\nاكتب «أيوه» عشان أنفّذ أو «لأ» عشان ألغي.`
  }

  if (/(انسي|امسح)/.test(text) && text.includes('حساسي')) {
    stagePending(uid, {
      tool: 'profile_clear',
      summary_ar: 'مسح الحساسيات المحفوظة',
      summary_en: 'Delete your saved allergies',
      run: () => clearAllergiesOf(uid),
    })
    return 'قبل ما أنفّذ محتاج تأكيدك:\n\n**مسح الحساسيات المحفوظة**\n\nاكتب «أيوه» عشان أنفّذ أو «لأ» عشان ألغي.'
  }

  if (has(text, ['خطة', 'خطه', 'plan'])) return mealPlanAnswer()
  if (has(text, ['كشري', 'koshari'])) return dishAnswer()
  if (has(text, INGREDIENT_WORDS))
    return recipesAnswer(allergiesOf(uid).map(allergenLabel), text.includes('حساسية'))
  return CLARIFY_ANSWER
}

export const chatHandlers = [
  http.post(api('/chat'), async ({ request }) => {
    const uid = bearerUser(request)
    if (!uid) return apiError(401, 'unauthorized', 'login required')
    const { message } = (await request.json()) as ChatIn
    await delay(1600)
    // dev helpers to see the error states without spending real quota
    if (message.includes('#429'))
      return apiError(429, 'rate_limited', 'Gemini free quota is used up for now. Try again later.')
    if (message.includes('#503'))
      return apiError(503, 'unavailable', 'The model is busy. Try again in a moment.')

    const answer = answerFor(uid, message.trim())
    addHistory(uid, 'user', message)
    addHistory(uid, 'assistant', answer)
    return HttpResponse.json<ChatOut>({ answer, user_id: uid })
  }),

  http.get(api('/pending'), async ({ request }) => {
    await delay(120)
    const uid = bearerUser(request)
    if (!uid) return apiError(401, 'unauthorized', 'login required')
    const p = peekPending(uid)
    const out: PendingOut = {
      pending: p ? { tool: p.tool, summary_ar: p.summary_ar, summary_en: p.summary_en } : null,
    }
    return HttpResponse.json(out)
  }),

  http.post(api('/pending/confirm'), async ({ request }) => {
    await delay()
    const uid = bearerUser(request)
    if (!uid) return apiError(401, 'unauthorized', 'login required')
    const p = takePending(uid)
    if (!p)
      return apiError(404, 'not_found', 'nothing is waiting for confirmation (it may have expired)')
    p.run()
    return HttpResponse.json({ done: true, tool: p.tool })
  }),

  http.post(api('/pending/cancel'), async ({ request }) => {
    await delay()
    const uid = bearerUser(request)
    if (!uid) return apiError(401, 'unauthorized', 'login required')
    return HttpResponse.json({ cancelled: takePending(uid) !== null })
  }),
]
