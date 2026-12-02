import { describe, expect, it } from 'vitest'
import { ApiError, isClientError } from './errors'
import { errorMessage } from './errorMessages'

describe('ApiError.fromResponse', () => {
  it('reads the backend error shape, with fields and candidates', () => {
    const err = ApiError.fromResponse(409, {
      error: {
        code: 'conflict',
        message: 'name matches several recipes',
        candidates: [{ recipe_id: 'egy:a' }],
        fields: [{ field: 'recipe.name', message: 'ambiguous' }],
      },
    })
    expect(err.status).toBe(409)
    expect(err.code).toBe('conflict')
    expect(err.candidates).toHaveLength(1)
    expect(err.fieldMessage('recipe.name')).toBe('ambiguous')
  })

  it('falls back to the FastAPI {detail} shape and a code from the status', () => {
    const err = ApiError.fromResponse(503, { detail: 'busy' })
    expect(err.code).toBe('unavailable')
    expect(err.message).toBe('busy')
  })

  it('handles an empty body', () => {
    expect(ApiError.fromResponse(500, null).code).toBe('server_error')
  })
})

describe('error helpers', () => {
  it('marks only 4xx as client errors', () => {
    expect(isClientError(new ApiError(422, 'invalid_request', ''))).toBe(true)
    expect(isClientError(new ApiError(503, 'unavailable', ''))).toBe(false)
    expect(isClientError(new Error('x'))).toBe(false)
  })

  it('gives an Arabic message per code, with overrides', () => {
    const locked = new ApiError(429, 'locked', 'locked')
    expect(errorMessage(locked)).toContain('5 دقايق')
    expect(errorMessage(locked, { locked: 'custom' })).toBe('custom')
    expect(errorMessage(new Error('boom'))).toContain('مشكلة')
  })
})
