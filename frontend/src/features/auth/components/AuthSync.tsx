import { useEffect, useEffectEvent } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { useLocation, useNavigate } from 'react-router'
import { setUnauthorizedHandler } from '@/lib/api'

/**
 * When any logged-in API call gets a 401 (token expired after 7 days, account removed),
 * drop the cached data and send the user to /login, then back here after logging in.
 * Renders nothing. Mount once inside the router.
 */
export function AuthSync() {
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const location = useLocation()

  // reads the latest location without re-registering the handler on every navigation
  const handleUnauthorized = useEffectEvent(() => {
    queryClient.clear()
    if (location.pathname === '/login') return
    const next = `${location.pathname}${location.search}`
    navigate(`/login?next=${encodeURIComponent(next)}&expired=1`, { replace: true })
  })

  useEffect(() => {
    setUnauthorizedHandler(() => handleUnauthorized())
    return () => setUnauthorizedHandler(null)
  }, [])

  return null
}
