import { afterEach, describe, expect, it, vi } from 'vitest'
import { tokenStorage } from '@/lib/auth/tokenStorage'
import { env } from '@/lib/env'
import { apiRequest, buildUrl, setUnauthorizedHandler } from './client'
import { ApiError } from './errors'

function mockFetch(status: number, body: unknown) {
  const fn = vi
    .fn()
    .mockResolvedValue(new Response(body === null ? '' : JSON.stringify(body), { status }))
  vi.stubGlobal('fetch', fn)
  return fn
}

afterEach(() => {
  vi.unstubAllGlobals()
  setUnauthorizedHandler(null)
})

describe('buildUrl', () => {
  it('joins arrays with commas and skips empty values', () => {
    expect(
      buildUrl('/recipes/search', {
        ingredients: ['رز', 'فراخ'],
        max_minutes: 45,
        exclude: [],
        lang: undefined,
      }),
    ).toBe(
      `${env.apiBaseUrl}/recipes/search?ingredients=${encodeURIComponent('رز,فراخ')}&max_minutes=45`,
    )
  })
})

describe('apiRequest', () => {
  it('sends JSON and the bearer token, and returns the body', async () => {
    tokenStorage.set('tok123')
    const fetchFn = mockFetch(200, { user_id: 'u_1', email: 'a@b.c', verified: false })

    const me = await apiRequest<{ user_id: string }>('/auth/me')

    expect(me.user_id).toBe('u_1')
    const [url, init] = fetchFn.mock.calls[0] as [string, RequestInit]
    expect(url).toBe(`${env.apiBaseUrl}/auth/me`)
    expect((init.headers as Record<string, string>).Authorization).toBe('Bearer tok123')
  })

  it('does not send the token when auth is false', async () => {
    tokenStorage.set('tok123')
    const fetchFn = mockFetch(200, { token: 't' })
    await apiRequest('/auth/login', {
      method: 'POST',
      body: { email: 'a', password: 'b' },
      auth: false,
    })
    const init = fetchFn.mock.calls[0]?.[1] as RequestInit
    expect((init.headers as Record<string, string>).Authorization).toBeUndefined()
    expect(init.body).toBe(JSON.stringify({ email: 'a', password: 'b' }))
  })

  it('throws ApiError with the backend code', async () => {
    mockFetch(409, { error: { code: 'taken', message: 'email already registered' } })
    await expect(
      apiRequest('/auth/register', { method: 'POST', body: {}, auth: false }),
    ).rejects.toMatchObject({
      status: 409,
      code: 'taken',
    })
  })

  it('forgets the token and calls the handler on 401 from a logged-in call', async () => {
    tokenStorage.set('expired')
    const handler = vi.fn()
    setUnauthorizedHandler(handler)
    mockFetch(401, { error: { code: 'unauthorized', message: 'login required' } })

    await expect(apiRequest('/pantry')).rejects.toBeInstanceOf(ApiError)
    expect(tokenStorage.get()).toBeNull()
    expect(handler).toHaveBeenCalledOnce()
  })

  it('reports a network failure as status 0', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')))
    await expect(apiRequest('/health', { auth: false })).rejects.toMatchObject({
      status: 0,
      code: 'network_error',
    })
  })
})

describe('401 that is not about the token', () => {
  it('keeps the user logged in on a wrong current password (invalid_credentials)', async () => {
    tokenStorage.set('valid-token')
    const handler = vi.fn()
    setUnauthorizedHandler(handler)
    mockFetch(401, { error: { code: 'invalid_credentials', message: 'wrong password' } })

    await expect(
      apiRequest('/auth/password', {
        method: 'POST',
        body: { old_password: 'x', new_password: 'y' },
      }),
    ).rejects.toMatchObject({ status: 401, code: 'invalid_credentials' })
    expect(tokenStorage.get()).toBe('valid-token')
    expect(handler).not.toHaveBeenCalled()
  })
})
