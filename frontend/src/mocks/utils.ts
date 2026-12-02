import { HttpResponse } from 'msw'
import { env } from '@/lib/env'
import type { ApiErrorBody, ApiFieldError } from '@/types/api'

/** Full URL pattern for a backend path, the same way the API client builds it. */
export function api(path: string): string {
  return `${env.apiBaseUrl}${path}`
}

/** An error in the backend's exact shape: {"error": {code, message, fields?}}. */
export function apiError(status: number, code: string, message: string, fields?: ApiFieldError[]) {
  const body: ApiErrorBody = { error: { code, message, ...(fields ? { fields } : {}) } }
  return HttpResponse.json(body, { status })
}

/** User id from "Authorization: Bearer mock.<user_id>", or null. */
export function bearerUser(request: Request): string | null {
  const header = request.headers.get('Authorization') ?? ''
  const match = /^Bearer mock\.(.+)$/i.exec(header)
  return match?.[1] ?? null
}

/** Absolute link like the backend mailer builds with RECIPE_APP_URL. */
export function appLink(path: string): string {
  const origin = typeof window !== 'undefined' ? window.location.origin : 'http://localhost:5173'
  return `${origin}${path}`
}
