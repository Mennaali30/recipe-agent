import { describe, expect, it } from 'vitest'
import {
  normalizeEmail,
  safeNext,
  validateConfirm,
  validateEmail,
  validatePassword,
} from './validation'

describe('auth validation', () => {
  it('checks emails', () => {
    expect(validateEmail('')).toBeDefined()
    expect(validateEmail('sara')).toBeDefined()
    expect(validateEmail(' sara@example.com ')).toBeUndefined()
    expect(normalizeEmail(' Sara@Example.COM ')).toBe('sara@example.com')
  })

  it('applies the backend password length rule (8-128)', () => {
    expect(validatePassword('1234567')).toBeDefined()
    expect(validatePassword('12345678')).toBeUndefined()
    expect(validatePassword('x'.repeat(129))).toBeDefined()
  })

  it('compares the confirmation', () => {
    expect(validateConfirm('abcdefgh', 'abcdefgh')).toBeUndefined()
    expect(validateConfirm('abcdefgh', 'abcdefgx')).toBeDefined()
  })

  it('only allows same-site next paths', () => {
    expect(safeNext('/pantry?x=1')).toBe('/pantry?x=1')
    expect(safeNext('https://evil.example')).toBe('/')
    expect(safeNext('//evil.example')).toBe('/')
    expect(safeNext('/\\evil.example')).toBe('/')
    expect(safeNext(null)).toBe('/')
  })
})
