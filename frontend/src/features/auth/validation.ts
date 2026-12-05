/** Client-side checks that mirror the backend rules (services/accounts.py). */

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
export const PASSWORD_MIN = 8
export const PASSWORD_MAX = 128

export function normalizeEmail(value: string): string {
  return value.trim().toLowerCase()
}

export function validateEmail(value: string): string | undefined {
  if (!value.trim()) return 'اكتب الإيميل.'
  if (!EMAIL_RE.test(value.trim())) return 'الإيميل مش مظبوط، مثلاً: sara@example.com'
  return undefined
}

export function validatePassword(value: string): string | undefined {
  if (!value) return 'اكتب الباسورد.'
  if (value.length < PASSWORD_MIN || value.length > PASSWORD_MAX)
    return `الباسورد لازم يكون من ${PASSWORD_MIN} لـ ${PASSWORD_MAX} حرف.`
  return undefined
}

export function validateConfirm(password: string, confirm: string): string | undefined {
  if (!confirm) return 'اكتب الباسورد تاني للتأكيد.'
  if (password !== confirm) return 'الباسوردين مش زي بعض.'
  return undefined
}

/**
 * Where to go after login. Only same-site paths are allowed, so a crafted
 * ?next=https://evil.example link cannot send people elsewhere.
 */
export function safeNext(value: string | null | undefined, fallback = '/'): string {
  if (!value || !value.startsWith('/') || value.startsWith('//') || value.startsWith('/\\'))
    return fallback
  return value
}

/** Read a text field from FormData. */
export function field(form: FormData, name: string): string {
  const value = form.get(name)
  return typeof value === 'string' ? value : ''
}
