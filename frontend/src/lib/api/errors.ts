import type { ApiErrorBody, ApiFieldError } from '@/types/api'

/** status 0 = the request never reached the server (offline, server down, CORS). */
export const NETWORK_ERROR = 'network_error'
export const ABORTED = 'aborted'

/**
 * One error type for every failed API call. `code` is the backend's machine code
 * (unauthorized, taken, locked, rate_limited, unavailable, conflict, ...).
 */
export class ApiError extends Error {
  readonly status: number
  readonly code: string
  readonly fields: ApiFieldError[]
  readonly candidates: unknown[]

  constructor(
    status: number,
    code: string,
    message: string,
    fields: ApiFieldError[] = [],
    candidates: unknown[] = [],
  ) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
    this.fields = fields
    this.candidates = candidates
  }

  /** Build an ApiError from any response body; works even when the body is not the standard shape. */
  static fromResponse(status: number, body: unknown): ApiError {
    if (isApiErrorBody(body)) {
      const { code, message, fields, candidates } = body.error
      return new ApiError(status, code, message, fields ?? [], candidates ?? [])
    }
    // FastAPI default shape {"detail": "..."} or plain text, just in case
    const detail =
      typeof body === 'object' && body !== null && 'detail' in body
        ? String((body as { detail: unknown }).detail)
        : typeof body === 'string' && body
          ? body
          : `HTTP ${status}`
    return new ApiError(status, codeForStatus(status), detail)
  }

  /** Message for one form field, if the server rejected it. */
  fieldMessage(field: string): string | undefined {
    return this.fields.find((f) => f.field === field)?.message
  }
}

export function isApiError(value: unknown): value is ApiError {
  return value instanceof ApiError
}

function isApiErrorBody(body: unknown): body is ApiErrorBody {
  if (typeof body !== 'object' || body === null || !('error' in body)) return false
  const error = (body as { error: unknown }).error
  return (
    typeof error === 'object' &&
    error !== null &&
    typeof (error as { code?: unknown }).code === 'string' &&
    typeof (error as { message?: unknown }).message === 'string'
  )
}

function codeForStatus(status: number): string {
  const map: Record<number, string> = {
    400: 'bad_request',
    401: 'unauthorized',
    403: 'forbidden',
    404: 'not_found',
    409: 'conflict',
    422: 'invalid_request',
    429: 'rate_limited',
    500: 'server_error',
    503: 'unavailable',
  }
  return map[status] ?? 'error'
}

/** True for errors the user cannot fix by retrying the same request (4xx). */
export function isClientError(error: unknown): boolean {
  return isApiError(error) && error.status >= 400 && error.status < 500
}
