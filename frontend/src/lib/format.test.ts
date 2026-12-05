import { describe, expect, it } from 'vitest'
import { daysUntil, formatEgp, formatExpiry, formatQuantity, greeting } from './format'

describe('format helpers', () => {
  it('formats quantities in friendly units', () => {
    expect(formatQuantity(2000, 'g')).toBe('2 كجم')
    expect(formatQuantity(1500, 'g')).toBe('1.5 كجم')
    expect(formatQuantity(400, 'ml')).toBe('400 مل')
    expect(formatQuantity(1000, 'ml')).toBe('1 لتر')
    expect(formatQuantity(4, 'piece')).toBe('4 حبة')
    expect(formatQuantity(2, 'sachet')).toBe('2 sachet')
  })

  it('counts days to a date, ignoring the time of day', () => {
    const today = new Date(2026, 11, 2, 23, 30)
    expect(daysUntil('2026-12-03', today)).toBe(1)
    expect(daysUntil('2026-12-02', today)).toBe(0)
    expect(daysUntil('2026-11-30', today)).toBe(-2)
    expect(daysUntil('2027-01-01', today)).toBe(30)
  })

  it('describes expiry in Arabic', () => {
    expect(formatExpiry(0)).toBe('بينتهي النهارده')
    expect(formatExpiry(1)).toBe('بينتهي بكرة')
    expect(formatExpiry(5)).toBe('بينتهي بعد 5 أيام')
    expect(formatExpiry(-2)).toBe('انتهى من يومين')
  })

  it('formats EGP amounts and ranges', () => {
    expect(formatEgp(55, 70)).toBe('55 – 70 ج.م')
    expect(formatEgp(40)).toBe('40 ج.م')
    expect(formatEgp(40.2, 39.8)).toBe('40 ج.م')
    expect(formatEgp(null)).toBe('—')
  })

  it('greets by time of day', () => {
    expect(greeting(new Date(2026, 0, 1, 9))).toBe('صباح الخير')
    expect(greeting(new Date(2026, 0, 1, 20))).toBe('مساء الخير')
  })
})
