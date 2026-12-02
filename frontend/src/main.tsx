import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { env } from './lib/env'
import { App } from './app/App'
import './app/styles/index.css'

const MOCK_START_TIMEOUT_MS = 4000

/**
 * Dev only: the mock API answers like the real backend until it runs.
 * Never blocks the app: if the service worker fails or hangs, the app renders anyway.
 */
async function enableMocks(): Promise<void> {
  if (!import.meta.env.DEV || !env.useMocks) return
  try {
    const { startMockApi } = await import('./mocks/browser')
    await Promise.race([
      startMockApi(),
      new Promise((_, reject) =>
        setTimeout(() => reject(new Error('timed out')), MOCK_START_TIMEOUT_MS),
      ),
    ])
  } catch (error) {
    console.warn('[mocks] The mock API could not start; API calls go to the real backend.', error)
  }
}

const root = document.getElementById('root')
if (!root) throw new Error('#root element is missing in index.html')

void enableMocks().then(() => {
  createRoot(root).render(
    <StrictMode>
      <App />
    </StrictMode>,
  )
})
