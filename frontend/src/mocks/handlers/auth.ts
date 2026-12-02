import { delay, http, HttpResponse } from 'msw'
import type {
  EmailIn,
  LoginIn,
  MeOut,
  PasswordIn,
  RegisterIn,
  ResetIn,
  SentOut,
  TokenIn,
  TokenOut,
} from '@/types/api'
import { db, type MockAccount } from '../db'
import { api, apiError, appLink, bearerUser } from '../utils'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const validPassword = (p: string) => p.length >= 8 && p.length <= 128

/** same shape as server.session_out (+ dev_link, as with RECIPE_DEV_MAIL=1) */
function session(a: MockAccount, devLink: string | null = null): TokenOut {
  return {
    token: `mock.${a.user_id}`,
    user_id: a.user_id,
    email: a.email,
    verified: a.verified,
    verification_required: false,
    dev_link: devLink,
  }
}

const verifyLink = (a: MockAccount) => appLink(`/verify-email?token=verify_${a.user_id}`)
const resetLink = (a: MockAccount) =>
  appLink(`/reset-password?token=reset_${a.user_id}_${Date.now()}`)

export const authHandlers = [
  http.post(api('/auth/register'), async ({ request }) => {
    await delay()
    const { email, password } = (await request.json()) as RegisterIn
    if (!EMAIL_RE.test(email.trim())) return apiError(422, 'bad_email', 'the email is not valid')
    if (!validPassword(password))
      return apiError(422, 'bad_password', 'password must be 8-128 characters')
    if (db.byEmail(email)) return apiError(409, 'taken', 'email already registered')
    const account = db.create(email, password)
    return HttpResponse.json(session(account, verifyLink(account)))
  }),

  http.post(api('/auth/login'), async ({ request }) => {
    await delay()
    const { email, password } = (await request.json()) as LoginIn
    const key = email.trim().toLowerCase()
    if (db.isLocked(key))
      return apiError(429, 'locked', 'too many wrong passwords: try again in 5 minutes')
    const account = db.byEmail(key)
    if (!account || account.password !== password) {
      db.recordFailure(key)
      return apiError(401, 'invalid_credentials', 'wrong email or password')
    }
    db.clearFailures(key)
    return HttpResponse.json(session(account))
  }),

  http.get(api('/auth/me'), async ({ request }) => {
    await delay(150)
    const account = db.byId(bearerUser(request) ?? '')
    if (!account) return apiError(401, 'unauthorized', 'login required')
    const out: MeOut = {
      user_id: account.user_id,
      email: account.email,
      verified: account.verified,
    }
    return HttpResponse.json(out)
  }),

  http.post(api('/auth/forgot'), async ({ request }) => {
    await delay()
    const { email } = (await request.json()) as EmailIn
    const account = db.byEmail(email)
    const out: SentOut = account ? { sent: true, dev_link: resetLink(account) } : { sent: true }
    return HttpResponse.json(out)
  }),

  http.post(api('/auth/reset'), async ({ request }) => {
    await delay()
    const { token, new_password } = (await request.json()) as ResetIn
    const userId = /^reset_(u_[a-z0-9]+)_\d+$/.exec(token)?.[1]
    const account = userId ? db.byId(userId) : undefined
    if (!account) return apiError(400, 'invalid_token', 'the link is not valid or has expired')
    // a too-short password keeps the link valid (backend behaviour)
    if (!validPassword(new_password))
      return apiError(422, 'bad_password', 'password must be 8-128 characters')
    if (!db.useResetToken(token)) return apiError(400, 'invalid_token', 'the link was already used')
    db.update(account.user_id, { password: new_password })
    return HttpResponse.json({ reset: true })
  }),

  http.post(api('/auth/verify'), async ({ request }) => {
    await delay()
    const { token } = (await request.json()) as TokenIn
    const account = db.byId(/^verify_(.+)$/.exec(token)?.[1] ?? '')
    if (!account) return apiError(400, 'invalid_token', 'the link is not valid or has expired')
    db.update(account.user_id, { verified: true })
    return HttpResponse.json({ verified: true })
  }),

  http.post(api('/auth/resend'), async ({ request }) => {
    await delay()
    const { email } = (await request.json()) as EmailIn
    const account = db.byEmail(email)
    const out: SentOut =
      account && !account.verified ? { sent: true, dev_link: verifyLink(account) } : { sent: true }
    return HttpResponse.json(out)
  }),

  http.post(api('/auth/password'), async ({ request }) => {
    await delay()
    const account = db.byId(bearerUser(request) ?? '')
    if (!account) return apiError(401, 'unauthorized', 'login required')
    const { old_password, new_password } = (await request.json()) as PasswordIn
    if (account.password !== old_password)
      return apiError(401, 'invalid_credentials', 'the current password is wrong')
    if (!validPassword(new_password))
      return apiError(422, 'bad_password', 'password must be 8-128 characters')
    db.update(account.user_id, { password: new_password })
    return HttpResponse.json({ changed: true })
  }),
]
