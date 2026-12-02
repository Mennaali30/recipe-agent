/**
 * Where the login token lives. The backend token lasts 7 days and has no refresh or logout list,
 * so "log out" simply forgets it. Subscribable so React can read it with useSyncExternalStore.
 */
const KEY = 'mk.token'
const listeners = new Set<() => void>()
let memoryToken: string | null = null

function read(): string | null {
  try {
    return localStorage.getItem(KEY)
  } catch {
    return memoryToken
  }
}

function notify() {
  listeners.forEach((listener) => listener())
}

export const tokenStorage = {
  get(): string | null {
    return read()
  },
  set(token: string): void {
    memoryToken = token
    try {
      localStorage.setItem(KEY, token)
    } catch {
      // private mode: keep it in memory for this tab
    }
    notify()
  },
  clear(): void {
    memoryToken = null
    try {
      localStorage.removeItem(KEY)
    } catch {
      // ignore
    }
    notify()
  },
  subscribe(listener: () => void): () => void {
    listeners.add(listener)
    const onStorage = (event: StorageEvent) => {
      if (event.key === KEY) listener()
    }
    window.addEventListener('storage', onStorage)
    return () => {
      listeners.delete(listener)
      window.removeEventListener('storage', onStorage)
    }
  },
}
