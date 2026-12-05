import type { ReactElement } from 'react'
import { render } from '@testing-library/react'
import { QueryClientProvider } from '@tanstack/react-query'
import { createMemoryRouter, type RouteObject } from 'react-router'
import { RouterProvider } from 'react-router/dom'
import { createQueryClient } from '@/lib/queryClient'

/**
 * Render routes in a memory router with a fresh query client, starting at `path`.
 * Returns the router so tests can check where the user ended up.
 */
export function renderRoutes(routes: RouteObject[], path: string) {
  const queryClient = createQueryClient()
  const router = createMemoryRouter(routes, { initialEntries: [path] })
  const view = render(
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  )
  return { ...view, router, queryClient }
}

/** A stand-in page that just shows its name. */
export function Stub({ name }: { name: string }): ReactElement {
  return <h1>{name}</h1>
}
