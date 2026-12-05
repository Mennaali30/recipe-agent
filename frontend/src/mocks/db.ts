/**
 * Tiny in-browser "database" for the mock API. Accounts are kept in localStorage so a page
 * reload keeps you logged in. Rules copied from the backend (services/accounts.py):
 * email stored lower case, password 8-128 chars, 5 wrong passwords lock the email for 5 minutes.
 */
export interface MockAccount {
  user_id: string
  email: string
  password: string
  verified: boolean
}

const KEY = 'mk.mock.accounts'
export const DEMO_EMAIL = 'demo@matbakhak.app'
export const DEMO_PASSWORD = 'demo1234'
export const LOCK_AFTER = 5
export const LOCK_MS = 5 * 60 * 1000

const seed = (): MockAccount[] => [
  { user_id: 'u_demo000001', email: DEMO_EMAIL, password: DEMO_PASSWORD, verified: true },
]

let accounts: MockAccount[] = load()
const failures = new Map<string, { count: number; lockedUntil: number }>()
const usedResetTokens = new Set<string>()

function load(): MockAccount[] {
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? (JSON.parse(raw) as MockAccount[]) : seed()
  } catch {
    return seed()
  }
}

function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(accounts))
  } catch {
    // ignore: storage blocked
  }
}

export const db = {
  byEmail: (email: string) => accounts.find((a) => a.email === email.trim().toLowerCase()),
  byId: (id: string) => accounts.find((a) => a.user_id === id),

  create(email: string, password: string): MockAccount {
    const account: MockAccount = {
      user_id: `u_${Math.random().toString(16).slice(2, 14).padEnd(12, '0')}`,
      email: email.trim().toLowerCase(),
      password,
      verified: false,
    }
    accounts = [...accounts, account]
    save()
    return account
  },

  update(id: string, patch: Partial<MockAccount>) {
    accounts = accounts.map((a) => (a.user_id === id ? { ...a, ...patch } : a))
    save()
  },

  /** true while this email is locked after too many wrong passwords */
  isLocked(email: string, now = Date.now()): boolean {
    const f = failures.get(email)
    return Boolean(f && f.lockedUntil > now)
  },
  recordFailure(email: string, now = Date.now()) {
    const f = failures.get(email) ?? { count: 0, lockedUntil: 0 }
    f.count += 1
    if (f.count >= LOCK_AFTER) {
      f.lockedUntil = now + LOCK_MS
      f.count = 0
    }
    failures.set(email, f)
  },
  clearFailures(email: string) {
    failures.delete(email)
  },

  /** reset links work once */
  useResetToken(token: string): boolean {
    if (usedResetTokens.has(token)) return false
    usedResetTokens.add(token)
    return true
  },

  /** tests: back to the seeded state */
  reset() {
    accounts = seed()
    failures.clear()
    usedResetTokens.clear()
    save()
  },
}
