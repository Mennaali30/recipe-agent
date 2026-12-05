import { env } from '@/lib/env'
import { tokenStorage } from '@/lib/auth/tokenStorage'
import { ABORTED, ApiError, NETWORK_ERROR } from './errors'

type QueryValue = string | number | boolean | null | undefined | readonly (string | number)[]

export interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE'
  /** sent as JSON */
  body?: unknown
  /** arrays are joined with commas, which is what the backend expects (ingredients=a,b) */
  query?: Record<string, QueryValue>
  signal?: AbortSignal
  /** send the Bearer token (default true) */
  auth?: boolean
}

type UnauthorizedHandler = () => void
let onUnauthorized: UnauthorizedHandler | null = null

/** The auth feature registers what happens on a 401 from a logged-in call (log out, go to /login). */
export function setUnauthorizedHandler(handler: UnauthorizedHandler | null): void {
  onUnauthorized = handler
}

export function buildUrl(path: string, query?: RequestOptions['query']): string {
  const url = `${env.apiBaseUrl}${path.startsWith('/') ? path : `/${path}`}`
  if (!query) return url
  const params = new URLSearchParams()
  for (const [key, value] of Object.entries(query)) {
    if (value === undefined || value === null || value === '') continue
    if (Array.isArray(value)) {
      if (value.length) params.set(key, value.join(','))
    } else {
      params.set(key, String(value))
    }
  }
  const qs = params.toString()
  return qs ? `${url}?${qs}` : url
}

async function readBody(response: Response): Promise<unknown> {
  const text = await response.text()
  if (!text) return null
  try {
    return JSON.parse(text) as unknown
  } catch {
    return text
  }
}

/**
 * Call the Matbakhak API. Resolves with the JSON body, or throws an ApiError.
 *
 * @example
 * const me = await apiRequest<MeOut>('/auth/me', { signal })
 * await apiRequest<TokenOut>('/auth/login', { method: 'POST', body: { email, password }, auth: false })
 */
export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = 'GET', body, query, signal, auth = true } = options
  const headers: Record<string, string> = { Accept: 'application/json' }
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  if (env.apiKey) headers['X-API-Key'] = env.apiKey

  const token = auth ? tokenStorage.get() : null
  if (token) headers.Authorization = `Bearer ${token}`

  let response: Response
  try {
    response = await fetch(buildUrl(path, query), {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal,
    })
  } catch (cause) {
    if (cause instanceof DOMException && cause.name === 'AbortError') {
      throw new ApiError(0, ABORTED, 'request aborted')
    }
    throw new ApiError(0, NETWORK_ERROR, 'could not reach the server')
  }

  const data = await readBody(response)
  if (!response.ok) {
    const error = ApiError.fromResponse(response.status, data)
    // An expired or revoked token ("unauthorized"): forget it. Other 401s are answers to the
    // request itself, e.g. a wrong current password on POST /auth/password ("invalid_credentials"),
    // and must NOT log the user out. Login failures (auth: false) are left to the form.
    if (response.status === 401 && token && error.code === 'unauthorized') {
      tokenStorage.clear()
      onUnauthorized?.()
    }
    throw error
  }
  return data as T
}
