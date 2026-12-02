import { useState, type ReactNode } from 'react'
import { QueryClientProvider } from '@tanstack/react-query'
import { createQueryClient } from '@/lib/queryClient'
import { ThemeSync } from '@/features/theme'

/** Everything the whole app needs: server-state cache and theme sync. */
export function AppProviders({ children }: { children: ReactNode }) {
  // one client per app instance (useState keeps it stable across re-renders)
  const [queryClient] = useState(createQueryClient)
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeSync />
      {children}
    </QueryClientProvider>
  )
}
