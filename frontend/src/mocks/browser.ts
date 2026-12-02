import { setupWorker } from 'msw/browser'
import { handlers } from './handlers'

/** Mock API in the browser (dev only, VITE_USE_MOCKS=true). Unmocked calls go to the real network. */
export async function startMockApi(): Promise<void> {
  const worker = setupWorker(...handlers)
  await worker.start({ onUnhandledFrame: 'bypass', quiet: true })
  console.info('[mocks] Mock API is on. Demo login: demo@matbakhak.app / demo1234')
}
