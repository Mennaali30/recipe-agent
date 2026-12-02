import '@testing-library/jest-dom/vitest'
import { afterAll, afterEach, beforeAll, vi } from 'vitest'
import { cleanup } from '@testing-library/react'
import { server } from '@/mocks/server'
import { db } from '@/mocks/db'
import { resetMockStores } from '@/mocks/handlers'
import { useMealPlanStore } from '@/features/meal-plans/mealPlanStore'
import { useBusinessStore } from '@/features/business/businessStore'

// Mock API for every test. A request with no handler fails the test.
beforeAll(() => server.listen({ onUnhandledFrame: 'error' }))
afterEach(() => {
  cleanup()
  server.resetHandlers()
  localStorage.clear()
  db.reset()
  resetMockStores()
  useMealPlanStore.setState({ byUser: {} })
  useBusinessStore.setState({ byUser: {} })
})
afterAll(() => server.close())

// jsdom has no scrollIntoView
Element.prototype.scrollIntoView = vi.fn()

// jsdom has no <dialog> methods
HTMLDialogElement.prototype.showModal ??= function (this: HTMLDialogElement) {
  this.open = true
}
HTMLDialogElement.prototype.close ??= function (this: HTMLDialogElement) {
  this.open = false
  this.dispatchEvent(new Event('close'))
}

// jsdom has no matchMedia
if (!window.matchMedia) {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: vi.fn().mockImplementation((query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  })
}
